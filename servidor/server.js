// Servidor local de l'app d'auditories.
// - Serveix l'app compilada (dist/spa), com feia `serve -s`.
// - Desa i retorna les auditories en un fitxer JSON del portatil:
//     GET /api/auditories  -> retorna dades/auditories.json ([] si no existeix)
//     PUT /api/auditories  -> desa el cos a dades/auditories.json (copia l'anterior a .bak)
// Nomes fa servir moduls de Node (sense dependencies).

const http = require("http")
const fs = require("fs")
const path = require("path")
const os = require("os")

const PORT = parseInt(process.env.PORT, 10) || 3003
const ARREL = path.resolve(__dirname, "..")
const DIR_APP = path.join(ARREL, "dist", "spa")
const DIR_DADES = path.join(ARREL, "dades")
const FITXER_DADES = path.join(DIR_DADES, "auditories.json")
const FITXER_BAK = path.join(DIR_DADES, "auditories.bak.json")
const MIDA_MAXIMA = 50 * 1024 * 1024 // 50 MB

const TIPUS = {
	".html": "text/html; charset=utf-8",
	".js": "application/javascript; charset=utf-8",
	".css": "text/css; charset=utf-8",
	".json": "application/json; charset=utf-8",
	".map": "application/json; charset=utf-8",
	".png": "image/png",
	".jpg": "image/jpeg",
	".jpeg": "image/jpeg",
	".gif": "image/gif",
	".svg": "image/svg+xml",
	".ico": "image/x-icon",
	".woff": "font/woff",
	".woff2": "font/woff2",
	".ttf": "font/ttf",
	".eot": "application/vnd.ms-fontobject",
	".pdf": "application/pdf",
	".txt": "text/plain; charset=utf-8"
}

if (!fs.existsSync(DIR_DADES)) fs.mkdirSync(DIR_DADES, { recursive: true })

function enviarJSON(res, codi, objecte) {
	res.writeHead(codi, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" })
	res.end(JSON.stringify(objecte))
}

function llegirAuditories(res) {
	fs.readFile(FITXER_DADES, "utf8", (err, text) => {
		if (err) {
			if (err.code === "ENOENT") return enviarJSON(res, 200, [])
			return enviarJSON(res, 500, { error: "No s'ha pogut llegir el fitxer de dades" })
		}
		res.writeHead(200, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" })
		res.end(text)
	})
}

function desarAuditories(req, res) {
	let trossos = []
	let mida = 0
	let avortat = false

	req.on("data", (tros) => {
		mida += tros.length
		if (mida > MIDA_MAXIMA) {
			avortat = true
			enviarJSON(res, 413, { error: "Dades massa grans" })
			req.destroy()
			return
		}
		trossos.push(tros)
	})

	req.on("end", () => {
		if (avortat) return
		const text = Buffer.concat(trossos).toString("utf8")

		let dades
		try {
			dades = JSON.parse(text)
		} catch (e) {
			return enviarJSON(res, 400, { error: "JSON no valid" })
		}
		if (!Array.isArray(dades)) return enviarJSON(res, 400, { error: "S'esperava una llista d'auditories" })

		try {
			if (fs.existsSync(FITXER_DADES)) fs.copyFileSync(FITXER_DADES, FITXER_BAK)
			// S'escriu primer a un temporal i despres es reanomena: si falla a mitges, no es perd el fitxer bo.
			const temporal = FITXER_DADES + ".tmp"
			fs.writeFileSync(temporal, JSON.stringify(dades), "utf8")
			fs.renameSync(temporal, FITXER_DADES)
		} catch (e) {
			console.error("Error desant les dades:", e)
			return enviarJSON(res, 500, { error: "No s'han pogut desar les dades" })
		}

		console.log(new Date().toISOString() + " - Desades " + dades.length + " auditories")
		enviarJSON(res, 200, { ok: true, total: dades.length })
	})
}

function servirFitxer(req, res, rutaUrl) {
	let ruta = decodeURIComponent(rutaUrl)
	let fitxer = path.normalize(path.join(DIR_APP, ruta))

	// No es pot sortir de dist/spa
	if (!fitxer.startsWith(DIR_APP)) {
		res.writeHead(403)
		return res.end()
	}

	fs.stat(fitxer, (err, info) => {
		// Si no existeix (o es una carpeta), es retorna index.html (mode SPA)
		if (err || !info.isFile()) fitxer = path.join(DIR_APP, "index.html")

		fs.readFile(fitxer, (err2, contingut) => {
			if (err2) {
				res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" })
				return res.end("No s'ha trobat l'app. Cal fer `npx quasar build`.")
			}
			const ext = path.extname(fitxer).toLowerCase()
			const capcaleres = { "Content-Type": TIPUS[ext] || "application/octet-stream" }
			if (ext === ".html") capcaleres["Cache-Control"] = "no-cache"
			res.writeHead(200, capcaleres)
			res.end(contingut)
		})
	})
}

const servidor = http.createServer((req, res) => {
	const rutaUrl = req.url.split("?")[0]

	if (rutaUrl === "/api/auditories") {
		if (req.method === "GET") return llegirAuditories(res)
		if (req.method === "PUT") return desarAuditories(req, res)
		return enviarJSON(res, 405, { error: "Metode no permes" })
	}

	if (req.method !== "GET" && req.method !== "HEAD") return enviarJSON(res, 405, { error: "Metode no permes" })
	servirFitxer(req, res, rutaUrl)
})

servidor.listen(PORT, "0.0.0.0", () => {
	console.log("Servidor d'auditories escoltant al port " + PORT)
	console.log("  App:   " + DIR_APP)
	console.log("  Dades: " + FITXER_DADES)
	console.log("  Adreces:")
	console.log("    http://localhost:" + PORT)
	const interficies = os.networkInterfaces()
	Object.keys(interficies).forEach((nom) => {
		interficies[nom].forEach((adr) => {
			if (adr.family === "IPv4" && !adr.internal) console.log("    http://" + adr.address + ":" + PORT + "   (" + nom + ")")
		})
	})
})
