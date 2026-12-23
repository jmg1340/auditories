// Servidor local de l'app d'auditories.
// - Serveix l'app compilada (dist/spa), com feia `serve -s`.
// - Desa i retorna les auditories en un fitxer JSON del portatil:
//     GET  /api/auditories  -> retorna dades/auditories.json ([] si no existeix)
//     PUT  /api/auditories  -> desa el cos a dades/auditories.json (copia l'anterior a .bak)
// - Desa les fotos associades a preguntes/apartats:
//     dades/fotos/<uidAuditoria>/<clau>/<nom>.jpg
//     GET    /api/fotos?auditoria=U             -> { clau: [nom, ...], ... }
//     POST   /api/fotos?auditoria=U&clau=K&nom=N (cos: image/jpeg) -> { ok, nom }
//     DELETE /api/fotos?auditoria=U&clau=K&nom=N -> esborra una foto
//     DELETE /api/fotos?auditoria=U             -> mou totes les fotos a dades/fotos_eliminades/
//     GET    /fotos/<U>/<K>/<N>                  -> la imatge
// - Adreces de xarxa del portatil en aquest moment (per al codi QR que obre l'app al mobil):
//     GET    /api/xarxa                          -> { port, adreces: [{ adreca, interficie, url }, ...] }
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
const DIR_FOTOS = path.join(DIR_DADES, "fotos")
const DIR_FOTOS_ELIMINADES = path.join(DIR_DADES, "fotos_eliminades")
const MIDA_MAXIMA_DADES = 50 * 1024 * 1024 // 50 MB
const MIDA_MAXIMA_FOTO = 15 * 1024 * 1024 // 15 MB

// Noms permesos (evita sortir de la carpeta de fotos)
const RE_AUDITORIA = /^[A-Za-z0-9_-]{1,64}$/
const RE_CLAU = /^[A-Za-z0-9_-]{1,200}$/
const RE_NOM = /^[A-Za-z0-9_-]{1,80}\.jpg$/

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

for (const dir of [DIR_DADES, DIR_FOTOS, DIR_FOTOS_ELIMINADES]) {
	if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
}

function enviarJSON(res, codi, objecte) {
	res.writeHead(codi, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" })
	res.end(JSON.stringify(objecte))
}

// Llegeix el cos de la peticio amb un limit de mida. Crida fet(err, buffer).
function llegirCos(req, res, midaMaxima, fet) {
	const trossos = []
	let mida = 0
	let avortat = false

	req.on("data", (tros) => {
		if (avortat) return
		mida += tros.length
		if (mida > midaMaxima) {
			avortat = true
			enviarJSON(res, 413, { error: "Dades massa grans" })
			req.destroy()
			return
		}
		trossos.push(tros)
	})
	req.on("end", () => {
		if (!avortat) fet(Buffer.concat(trossos))
	})
	req.on("error", () => {
		avortat = true
	})
}

// Escriu un fitxer de forma segura: primer a un temporal i despres es reanomena
function escriureSegur(fitxer, contingut) {
	const temporal = fitxer + ".tmp"
	fs.writeFileSync(temporal, contingut)
	fs.renameSync(temporal, fitxer)
}

// ---------- AUDITORIES ----------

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
	llegirCos(req, res, MIDA_MAXIMA_DADES, (buffer) => {
		let dades
		try {
			dades = JSON.parse(buffer.toString("utf8"))
		} catch (e) {
			return enviarJSON(res, 400, { error: "JSON no valid" })
		}
		if (!Array.isArray(dades)) return enviarJSON(res, 400, { error: "S'esperava una llista d'auditories" })

		try {
			if (fs.existsSync(FITXER_DADES)) fs.copyFileSync(FITXER_DADES, FITXER_BAK)
			escriureSegur(FITXER_DADES, JSON.stringify(dades))
		} catch (e) {
			console.error("Error desant les dades:", e)
			return enviarJSON(res, 500, { error: "No s'han pogut desar les dades" })
		}

		console.log(new Date().toISOString() + " - Desades " + dades.length + " auditories")
		enviarJSON(res, 200, { ok: true, total: dades.length })
	})
}

// ---------- FOTOS ----------

// Retorna { clau: [noms...] } de totes les fotos d'una auditoria
function llistarFotos(res, auditoria) {
	const dirAuditoria = path.join(DIR_FOTOS, auditoria)
	const resultat = {}
	try {
		if (fs.existsSync(dirAuditoria)) {
			fs.readdirSync(dirAuditoria, { withFileTypes: true }).forEach((entrada) => {
				if (!entrada.isDirectory() || !RE_CLAU.test(entrada.name)) return
				const noms = fs.readdirSync(path.join(dirAuditoria, entrada.name)).filter((n) => RE_NOM.test(n)).sort()
				if (noms.length > 0) resultat[entrada.name] = noms
			})
		}
	} catch (e) {
		console.error("Error llistant fotos:", e)
		return enviarJSON(res, 500, { error: "No s'han pogut llistar les fotos" })
	}
	enviarJSON(res, 200, resultat)
}

function desarFoto(req, res, auditoria, clau, nom) {
	llegirCos(req, res, MIDA_MAXIMA_FOTO, (buffer) => {
		// Comprova que es un JPEG (comenca per FF D8 FF)
		if (buffer.length < 3 || buffer[0] !== 0xff || buffer[1] !== 0xd8 || buffer[2] !== 0xff) {
			return enviarJSON(res, 400, { error: "La foto ha de ser JPEG" })
		}
		try {
			const dir = path.join(DIR_FOTOS, auditoria, clau)
			fs.mkdirSync(dir, { recursive: true })
			// El nom el genera el client: si es reenvia la mateixa foto, se sobreescriu (sense duplicats)
			escriureSegur(path.join(dir, nom), buffer)
		} catch (e) {
			console.error("Error desant la foto:", e)
			return enviarJSON(res, 500, { error: "No s'ha pogut desar la foto" })
		}
		console.log(new Date().toISOString() + " - Foto desada: " + auditoria + "/" + clau + "/" + nom + " (" + Math.round(buffer.length / 1024) + " KB)")
		enviarJSON(res, 200, { ok: true, nom: nom })
	})
}

function eliminarFoto(res, auditoria, clau, nom) {
	const fitxer = path.join(DIR_FOTOS, auditoria, clau, nom)
	try {
		if (fs.existsSync(fitxer)) fs.unlinkSync(fitxer)
		// Si la carpeta de la clau queda buida, s'esborra
		const dir = path.dirname(fitxer)
		if (fs.existsSync(dir) && fs.readdirSync(dir).length === 0) fs.rmdirSync(dir)
	} catch (e) {
		console.error("Error eliminant la foto:", e)
		return enviarJSON(res, 500, { error: "No s'ha pogut eliminar la foto" })
	}
	console.log(new Date().toISOString() + " - Foto eliminada: " + auditoria + "/" + clau + "/" + nom)
	enviarJSON(res, 200, { ok: true })
}

// En eliminar una auditoria, les fotos no s'esborren: es mouen a dades/fotos_eliminades/
function eliminarFotosAuditoria(res, auditoria) {
	const dir = path.join(DIR_FOTOS, auditoria)
	try {
		if (fs.existsSync(dir)) {
			const desti = path.join(DIR_FOTOS_ELIMINADES, auditoria + "_" + Date.now())
			fs.renameSync(dir, desti)
			console.log(new Date().toISOString() + " - Fotos de l'auditoria " + auditoria + " mogudes a " + desti)
		}
	} catch (e) {
		console.error("Error movent les fotos de l'auditoria:", e)
		return enviarJSON(res, 500, { error: "No s'han pogut moure les fotos" })
	}
	enviarJSON(res, 200, { ok: true })
}

function apiFotos(req, res, parametres) {
	const auditoria = parametres.get("auditoria") || ""
	const clau = parametres.get("clau")
	const nom = parametres.get("nom")

	if (!RE_AUDITORIA.test(auditoria)) return enviarJSON(res, 400, { error: "Auditoria no valida" })
	if (clau !== null && !RE_CLAU.test(clau)) return enviarJSON(res, 400, { error: "Clau no valida" })
	if (nom !== null && !RE_NOM.test(nom)) return enviarJSON(res, 400, { error: "Nom no valid" })

	if (req.method === "GET" && clau === null) return llistarFotos(res, auditoria)
	if (req.method === "POST" && clau !== null && nom !== null) return desarFoto(req, res, auditoria, clau, nom)
	if (req.method === "DELETE" && clau !== null && nom !== null) return eliminarFoto(res, auditoria, clau, nom)
	if (req.method === "DELETE" && clau === null && nom === null) return eliminarFotosAuditoria(res, auditoria)
	enviarJSON(res, 400, { error: "Peticio no valida" })
}

// GET /fotos/<auditoria>/<clau>/<nom>
function servirFoto(res, rutaUrl) {
	const parts = rutaUrl.split("/") // ["", "fotos", auditoria, clau, nom]
	if (parts.length !== 5 || !RE_AUDITORIA.test(parts[2]) || !RE_CLAU.test(parts[3]) || !RE_NOM.test(parts[4])) {
		res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" })
		return res.end("No trobada")
	}
	const fitxer = path.join(DIR_FOTOS, parts[2], parts[3], parts[4])
	fs.readFile(fitxer, (err, contingut) => {
		if (err) {
			res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" })
			return res.end("No trobada")
		}
		// El nom de cada foto es unic: es pot desar a la memoria cau del navegador
		res.writeHead(200, { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=31536000, immutable" })
		res.end(contingut)
	})
}

// ---------- APP (dist/spa) ----------

function servirFitxer(res, rutaUrl) {
	let ruta
	try {
		ruta = decodeURIComponent(rutaUrl)
	} catch (e) {
		res.writeHead(400)
		return res.end()
	}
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

// ---------- XARXA ----------

// Adreces IPv4 del portatil (es calculen a cada peticio: la IP pot canviar si es canvia de xarxa).
// Primer les que mes probablement son la wifi/LAN on hi ha el mobil; les d'adaptadors virtuals (VPN, WSL, VirtualBox...) al final.
function adrecesXarxa() {
	const interficies = os.networkInterfaces()
	const virtual = /vethernet|virtual|vmware|vbox|wsl|hyper-v|docker|loopback|tailscale|zerotier|vpn|tap|tun/i
	const puntuacio = (adr, nom) => {
		let p = 0
		if (virtual.test(nom)) p -= 100
		if (/wi-?fi|wlan|wireless/i.test(nom)) p += 20
		if (/^192\.168\./.test(adr)) p += 10
		else if (/^10\./.test(adr) || /^172\.(1[6-9]|2\d|3[01])\./.test(adr)) p += 5
		if (/^169\.254\./.test(adr)) p -= 50 // sense DHCP
		return p
	}
	const adreces = []
	Object.keys(interficies).forEach((nom) => {
		interficies[nom].forEach((adr) => {
			if (adr.family === "IPv4" && !adr.internal) {
				adreces.push({ adreca: adr.address, interficie: nom, url: "http://" + adr.address + ":" + PORT, p: puntuacio(adr.address, nom) })
			}
		})
	})
	adreces.sort((a, b) => b.p - a.p)
	return adreces.map(({ adreca, interficie, url }) => ({ adreca, interficie, url }))
}

// ---------- SERVIDOR ----------

const servidor = http.createServer((req, res) => {
	const url = new URL(req.url, "http://localhost")
	const rutaUrl = url.pathname

	if (rutaUrl === "/api/auditories") {
		if (req.method === "GET") return llegirAuditories(res)
		if (req.method === "PUT") return desarAuditories(req, res)
		return enviarJSON(res, 405, { error: "Metode no permes" })
	}

	if (rutaUrl === "/api/fotos") return apiFotos(req, res, url.searchParams)

	if (rutaUrl === "/api/xarxa") {
		if (req.method !== "GET") return enviarJSON(res, 405, { error: "Metode no permes" })
		return enviarJSON(res, 200, { port: PORT, adreces: adrecesXarxa() })
	}

	if (req.method !== "GET" && req.method !== "HEAD") return enviarJSON(res, 405, { error: "Metode no permes" })

	if (rutaUrl.startsWith("/fotos/")) return servirFoto(res, rutaUrl)

	servirFitxer(res, rutaUrl)
})

servidor.listen(PORT, "0.0.0.0", () => {
	console.log("Servidor d'auditories escoltant al port " + PORT)
	console.log("  App:   " + DIR_APP)
	console.log("  Dades: " + FITXER_DADES)
	console.log("  Fotos: " + DIR_FOTOS)
	console.log("  Adreces:")
	console.log("    http://localhost:" + PORT)
	adrecesXarxa().forEach((a) => console.log("    " + a.url + "   (" + a.interficie + ")"))
})
