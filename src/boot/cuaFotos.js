// Cua d'enviament de fotos en segon pla.
//
// - Les fotos noves es desen a IndexedDB (no es perden si es recarrega la pagina)
//   i s'envien d'una en una al servidor: POST /api/fotos?auditoria=U&clau=K&nom=N
// - Si un enviament falla, es reintenta automaticament (5 s, 15 s, 30 s i despres cada 60 s),
//   en tornar la connexio i en tornar a l'app. Tambe es pot reintentar a ma.
// - Es pot cancel·lar una foto o totes (si s'esta enviant, s'avorta la peticio).
// - El nom de cada foto el genera el client: si un reenviament arriba dues vegades,
//   el servidor sobreescriu el mateix fitxer (no hi ha duplicats).
// - Tambe guarda la llista de fotos del servidor de l'auditoria oberta ({ clau: [noms] }).
//
// S'hi accedeix des dels components amb this.$cuaFotos (estat reactiu a this.$cuaFotos.estat).

import axios from 'axios'

const NOM_DB = 'auditoriaFotos'
const MAGATZEM = 'pendents'
const ESPERES = [5, 15, 30, 60] // segons d'espera entre reintents automatics
const VIGENCIA_LLISTA = 10000 // ms: la llista del servidor es torna a demanar si es mes antiga

// ---------- IndexedDB (fotos pendents d'enviar) ----------

let dbPromesa = null

function obrirDB () {
	if (!dbPromesa) {
		dbPromesa = new Promise((resolve, reject) => {
			if (!window.indexedDB) return reject(new Error('IndexedDB no disponible'))
			const peticio = window.indexedDB.open(NOM_DB, 1)
			peticio.onupgradeneeded = () => peticio.result.createObjectStore(MAGATZEM, { keyPath: 'id' })
			peticio.onsuccess = () => resolve(peticio.result)
			peticio.onerror = () => reject(peticio.error)
		})
	}
	return dbPromesa
}

function operacioDB (mode, fn) {
	return obrirDB().then((db) => new Promise((resolve, reject) => {
		const tx = db.transaction(MAGATZEM, mode)
		const peticio = fn(tx.objectStore(MAGATZEM))
		tx.oncomplete = () => resolve(peticio ? peticio.result : undefined)
		tx.onerror = () => reject(tx.error)
		tx.onabort = () => reject(tx.error)
	}))
}

// Si IndexedDB falla (p. ex. navegacio privada), la cua funciona igual pero nomes en memoria
function avisDB (e) {
	console.warn('IndexedDB no disponible: les fotos pendents nomes es guarden en memoria.', e)
}

const db = {
	totes: () => operacioDB('readonly', (s) => s.getAll()).catch((e) => { avisDB(e); return [] }),
	desar: (registre) => operacioDB('readwrite', (s) => s.put(registre)).catch(avisDB),
	esborrar: (id) => operacioDB('readwrite', (s) => s.delete(id)).catch(avisDB)
}

function blobAArrayBuffer (blob) {
	return new Promise((resolve, reject) => {
		const lector = new FileReader()
		lector.onload = () => resolve(lector.result)
		lector.onerror = () => reject(lector.error)
		lector.readAsArrayBuffer(blob)
	})
}

// ---------- Estat ----------

let Vue = null // s'assigna al boot
let estat = null

// Els blobs no es posen a l'estat reactiu (Vue no els ha d'observar)
const blobs = new Map()

let enviantId = null
let cancelador = null
let temporitzador = null
let fallades = 0
let carregantLlista = null // { uid, promesa }
let llistaCarregadaA = 0

function nouId () {
	return Date.now() + '_' + Math.random().toString(36).slice(2, 8)
}

function urlApi (uid, clau, nom) {
	let url = '/api/fotos?auditoria=' + encodeURIComponent(uid)
	if (clau) url += '&clau=' + encodeURIComponent(clau)
	if (nom) url += '&nom=' + encodeURIComponent(nom)
	return url
}

function urlFotoServidor (uid, clau, nom) {
	return '/fotos/' + encodeURIComponent(uid) + '/' + encodeURIComponent(clau) + '/' + encodeURIComponent(nom)
}

function buscar (id) {
	return estat.pendents.find((p) => p.id === id)
}

// Treu una foto de la cua (de l'estat, de la memoria i d'IndexedDB)
function treure (id) {
	const index = estat.pendents.findIndex((p) => p.id === id)
	if (index >= 0) {
		const p = estat.pendents[index]
		if (p.url) URL.revokeObjectURL(p.url)
		estat.pendents.splice(index, 1)
	}
	blobs.delete(id)
	return db.esborrar(id)
}

function afegirALlistaServidor (uid, clau, nom) {
	if (estat.uidServidor !== uid) return
	const llista = estat.servidor[clau] || []
	if (llista.indexOf(nom) < 0) Vue.set(estat.servidor, clau, llista.concat([nom]).sort())
}

function treureDeLlistaServidor (uid, clau, nom) {
	if (estat.uidServidor !== uid || !estat.servidor[clau]) return
	const llista = estat.servidor[clau].filter((n) => n !== nom)
	if (llista.length > 0) Vue.set(estat.servidor, clau, llista)
	else Vue.delete(estat.servidor, clau)
}

// ---------- Enviament ----------

function processar () {
	if (enviantId) return
	clearTimeout(temporitzador)
	temporitzador = null

	const seguent = estat.pendents.find((p) => p.estat === 'pendent' || p.estat === 'error')
	if (!seguent) {
		fallades = 0
		estat.esperaFins = 0
		return
	}

	const espera = estat.esperaFins - Date.now()
	if (espera > 0) {
		temporitzador = setTimeout(processar, espera)
		return
	}

	enviar(seguent)
}

function enviar (p) {
	const blob = blobs.get(p.id)
	if (!blob) {
		// No hauria de passar: sense dades no es pot enviar
		p.estat = 'rebutjada'
		p.error = "No s'han trobat les dades de la foto"
		return processar()
	}

	enviantId = p.id
	p.estat = 'enviant'
	p.error = null
	const font = axios.CancelToken.source()
	cancelador = font

	axios.post(urlApi(p.uid, p.clau, p.nom), blob, {
		headers: { 'Content-Type': 'image/jpeg' },
		cancelToken: font.token,
		timeout: 120000
	})
		.then((resposta) => {
			if (!resposta.data || resposta.data.ok !== true) throw new Error('Resposta inesperada del servidor')
			fallades = 0
			estat.esperaFins = 0
			estat.servidorDisponible = true
			afegirALlistaServidor(p.uid, p.clau, p.nom)
			return treure(p.id)
		})
		.catch((e) => {
			if (axios.isCancel(e)) return // cancel·lada: ja s'ha tret de la cua
			const codi = e.response && e.response.status
			if (codi === 400 || codi === 413) {
				// El servidor la rebutja: no te sentit reintentar-la automaticament
				p.estat = 'rebutjada'
				p.error = (e.response.data && e.response.data.error) || ('Error ' + codi)
				return
			}
			p.estat = 'error'
			p.intents++
			p.error = codi ? ('Error del servidor (' + codi + ')') : 'Servidor no disponible'
			fallades++
			estat.servidorDisponible = false
			estat.esperaFins = Date.now() + ESPERES[Math.min(fallades - 1, ESPERES.length - 1)] * 1000
		})
		.then(() => {
			enviantId = null
			cancelador = null
			processar()
		})
}

// ---------- API publica ----------

const cuaFotos = {
	get estat () { return estat },

	urlFotoServidor,

	// Afegeix una foto (Blob JPEG) a la cua. Retorna una promesa amb el nom de la foto.
	// - nomFoto (opcional): nom que s'ha de conservar (fotos importades d'un .zip). Si no, es genera.
	afegir (uid, clau, blob, nomFoto) {
		const id = nouId()
		const nom = (nomFoto && /^[A-Za-z0-9_-]{1,80}\.jpg$/.test(nomFoto)) ? nomFoto : id + '.jpg'
		blobs.set(id, blob)
		estat.pendents.push({
			id, uid, clau, nom,
			creada: Date.now(),
			estat: 'pendent',
			intents: 0,
			error: null,
			url: URL.createObjectURL(blob)
		})
		// Primer es desa a IndexedDB (per no perdre-la) i despres s'envia
		return blobAArrayBuffer(blob)
			.then((dades) => db.desar({ id, uid, clau, nom, creada: Date.now(), dades }))
			.catch(avisDB)
			.then(() => {
				processar()
				return nom
			})
	},

	// Cancel·la l'enviament d'una foto i la descarta
	cancellar (id) {
		if (enviantId === id && cancelador) cancelador.cancel('Cancel·lada per l\'usuari')
		return treure(id).then(() => processar())
	},

	// Cancel·la totes les fotos pendents (o nomes les d'una auditoria)
	cancellarTotes (uid) {
		const ids = estat.pendents.filter((p) => !uid || p.uid === uid).map((p) => p.id)
		return Promise.all(ids.map((id) => {
			if (enviantId === id && cancelador) cancelador.cancel('Cancel·lada per l\'usuari')
			return treure(id)
		})).then(() => processar())
	},

	// Reintenta ara (una foto concreta o totes les pendents)
	reintentar (id) {
		if (id) {
			const p = buscar(id)
			if (p && p.estat !== 'enviant') p.estat = 'pendent'
		} else {
			estat.pendents.forEach((p) => { if (p.estat === 'rebutjada') return; if (p.estat !== 'enviant') p.estat = 'pendent' })
		}
		fallades = 0
		estat.esperaFins = 0
		processar()
	},

	// Carrega la llista de fotos del servidor d'una auditoria (si no es recent o es una altra auditoria)
	carregarServidor (uid, forcar) {
		if (!uid) return Promise.resolve()
		if (carregantLlista && carregantLlista.uid === uid) return carregantLlista.promesa
		if (!forcar && estat.uidServidor === uid && (Date.now() - llistaCarregadaA) < VIGENCIA_LLISTA) return Promise.resolve()

		const promesa = axios.get(urlApi(uid))
			.then((resposta) => {
				const dades = resposta.data
				if (!dades || typeof dades !== 'object' || Array.isArray(dades)) throw new Error('Resposta inesperada del servidor')
				estat.servidor = dades
				estat.uidServidor = uid
				estat.servidorDisponible = true
				llistaCarregadaA = Date.now()
			})
			.catch((e) => {
				console.log('No es pot obtenir la llista de fotos del servidor:', e)
				if (estat.uidServidor !== uid) {
					estat.servidor = {}
					estat.uidServidor = uid
				}
				estat.servidorDisponible = false
			})
			.then(() => { carregantLlista = null })
		carregantLlista = { uid, promesa }
		return promesa
	},

	// Elimina una foto que ja es al servidor
	eliminarDelServidor (uid, clau, nom) {
		return axios.delete(urlApi(uid, clau, nom)).then((resposta) => {
			if (!resposta.data || resposta.data.ok !== true) throw new Error('Resposta inesperada del servidor')
			treureDeLlistaServidor(uid, clau, nom)
		})
	},

	// Elimina totes les fotos d'una clau (p. ex. en eliminar un rack): descarta les pendents i esborra les del servidor
	eliminarClau (uid, clau) {
		const ids = estat.pendents.filter((p) => p.uid === uid && p.clau === clau).map((p) => p.id)
		return Promise.all(ids.map((id) => this.cancellar(id)))
			.then(() => this.carregarServidor(uid, true))
			.then(() => {
				const noms = (estat.uidServidor === uid && estat.servidor[clau]) ? estat.servidor[clau].slice() : []
				return Promise.all(noms.map((nom) => this.eliminarDelServidor(uid, clau, nom)))
			})
			.catch((e) => console.log("No s'han pogut eliminar les fotos de " + clau + ":", e))
	},

	// En eliminar una auditoria: descarta les pendents i el servidor en mou les fotos a fotos_eliminades/
	eliminarAuditoria (uid) {
		return this.cancellarTotes(uid)
			.then(() => axios.delete(urlApi(uid)))
			.then(() => {
				if (estat.uidServidor === uid) estat.servidor = {}
			})
			.catch((e) => console.log("No s'han pogut moure les fotos de l'auditoria eliminada:", e))
	},

	// Recupera les fotos pendents d'IndexedDB i comenca a enviar-les
	iniciar () {
		db.totes().then((registres) => {
			registres.sort((a, b) => a.creada - b.creada).forEach((r) => {
				if (buscar(r.id)) return
				const blob = new Blob([r.dades], { type: 'image/jpeg' })
				blobs.set(r.id, blob)
				estat.pendents.push({
					id: r.id, uid: r.uid, clau: r.clau, nom: r.nom,
					creada: r.creada,
					estat: 'pendent',
					intents: 0,
					error: null,
					url: URL.createObjectURL(blob)
				})
			})
			processar()
		})

		// Reintenta en tornar la connexio o en tornar a l'app
		window.addEventListener('online', () => cuaFotos.reintentar())
		document.addEventListener('visibilitychange', () => {
			if (document.visibilityState === 'visible' && estat.pendents.length > 0) cuaFotos.reintentar()
		})
	}
}

export default ({ Vue: VueApp }) => {
	Vue = VueApp
	estat = Vue.observable({
		pendents: [], // { id, uid, clau, nom, creada, estat: 'pendent'|'enviant'|'error'|'rebutjada', intents, error, url }
		servidor: {}, // fotos al servidor de l'auditoria uidServidor: { clau: [noms] }
		uidServidor: null,
		servidorDisponible: true,
		esperaFins: 0 // moment (ms) del proper reintent automatic
	})
	Vue.prototype.$cuaFotos = cuaFotos
	cuaFotos.iniciar()
}
