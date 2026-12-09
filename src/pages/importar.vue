<template>
	<q-page class="q-pa-md">
		<div class="column items-center">
			<div style="width: 100%; max-width: 800px">

				<div class="text-center q-mb-lg text-h5">IMPORTAR</div>

				<!-- 1. ORIGEN: FITXER .json (o contingut enganxat) -->
				<q-card class="q-pa-md">
					<div class="text-subtitle1 text-weight-medium q-mb-sm">1. Selecciona el fichero exportado (.zip con fotos o .json)</div>

					<q-file
						v-model="fitxer"
						accept=".json,application/json,.zip,application/zip"
						label="Fichero .zip o .json (todas las auditorías o una sola)"
						filled
						clearable
						@input="llegirFitxer"
					>
						<template v-slot:prepend>
							<q-icon name="attach_file" />
						</template>
					</q-file>

					<q-expansion-item dense dense-toggle label="...o pega el contenido del fichero" class="q-mt-sm text-grey-8">
						<q-input
							v-model="textEnganxat"
							type="textarea"
							label="Contenido JSON"
							dense
							filled
							autogrow
							bg-color="brown-2"
							color="red-10"
							class="q-mt-sm"
						/>
						<q-btn
							dense
							no-caps
							color="blue-10"
							class="q-mt-sm"
							label="Leer el contenido pegado"
							:disable="!textEnganxat"
							@click="processarText(textEnganxat, 'el contenido pegado')"
						/>
					</q-expansion-item>
				</q-card>

				<!-- ERROR DE LECTURA -->
				<q-card v-if="error" class="q-pa-md q-mt-md bg-red-1 text-red-9">
					<q-icon name="error" class="q-mr-sm" />{{ error }}
				</q-card>

				<!-- 2. AUDITORIES TROBADES I IMPORTACIO -->
				<q-card v-if="auditoriesLlegides" class="q-pa-md q-mt-md">
					<div class="text-subtitle1 text-weight-medium">
						2. {{ auditoriesLlegides.length === 1 ? '1 auditoría encontrada' : auditoriesLlegides.length + ' auditorías encontradas' }}
						en {{ origen }}
					</div>

					<div v-if="fotosZip" class="text-caption text-blue-10">
						<q-icon name="photo_library" class="q-mr-xs" />
						{{ fotosZip.length === 1 ? '1 foto' : fotosZip.length + ' fotos' }} en el fichero.
					</div>

					<q-list dense separator class="q-my-sm">
						<q-item v-for="(auditoria, index) in auditoriesLlegides" :key="index">
							<q-item-section>{{ etiqueta(auditoria) }}</q-item-section>
						</q-item>
					</q-list>

					<div class="text-caption q-mb-md" :class="campsAfegits > 0 ? 'text-blue-10' : 'text-grey-7'">
						<q-icon name="playlist_add" class="q-mr-xs" />
						<template v-if="campsAfegits > 0">
							Se han añadido {{ campsAfegits }} campos nuevos de la plantilla actual que no estaban en el fichero.
						</template>
						<template v-else>
							El fichero ya contiene todos los campos de la plantilla actual.
						</template>
					</div>

					<q-btn
						color="blue-10"
						icon="file_download"
						label="Importar"
						:loading="important"
						:disable="!auditoriesCarregades"
						@click="preguntarMode"
					/>
					<span v-if="!auditoriesCarregades" class="q-ml-md text-caption text-grey-7">Cargando las auditorías de la app...</span>
				</q-card>

			</div>
		</div>
	</q-page>
</template>

<script>
import { carregarAuditories } from "../js/carregarAuditories"
import { desarAuditories } from "../js/desarAuditories"
import { completarAuditoria } from "../js/completarAuditoria"
import JSZip from "jszip"

// Ruta d'una foto dins del .zip exportat: fotos/<uidAuditoria>/<clau>/<nom>.jpg (mateixos patrons que el servidor)
const RE_FOTO_ZIP = /^fotos\/([A-Za-z0-9_-]{1,64})\/([A-Za-z0-9_-]{1,200})\/([A-Za-z0-9_-]{1,80}\.jpg)$/

function esObjectePla (valor) {
	return valor !== null && typeof valor === 'object' && !Array.isArray(valor)
}

export default {
	name: 'PageImportar',

	data () {
		return {
			fitxer: null,
			textEnganxat: "",
			origen: "",
			error: "",
			auditoriesLlegides: null, // auditories del fitxer, ja completades amb la plantilla
			campsAfegits: 0,
			fotosZip: null, // fotos del .zip: [{ uid, clau, nom, entrada }] (null si es un .json)
			auditoriesCarregades: false, // les de l'app (cal tenir-les abans d'afegir-hi les importades)
			important: false
		}
	},

	created () {
		// Si s'entra directament a aquesta pantalla, primer es carreguen les auditories de l'app:
		// si no, en afegir-hi les importades i desar, es perdrien les del servidor.
		carregarAuditories(this).then(() => { this.auditoriesCarregades = true })
	},

	computed: {
		auditoriesApp () {
			return this.$store.state.mAuditoria.auditories
		}
	},

	methods: {
		reiniciar () {
			this.error = ""
			this.auditoriesLlegides = null
			this.campsAfegits = 0
			this.fotosZip = null
		},

		llegirFitxer (fitxer) {
			this.reiniciar()
			if (!fitxer) return
			if (/\.zip$/i.test(fitxer.name)) return this.llegirZip(fitxer)

			const lector = new FileReader()
			lector.onload = () => this.processarText(lector.result, "«" + fitxer.name + "»")
			lector.onerror = () => { this.error = "No se ha podido leer el fichero." }
			lector.readAsText(fitxer, "utf-8")
		},

		// .zip exportat amb fotos: el .json de l'arrel i les fotos (fotos/<uid>/<clau>/<nom>.jpg)
		llegirZip (fitxer) {
			JSZip.loadAsync(fitxer)
				.then((zip) => {
					const jsons = zip.file(/^[^/]+\.json$/i)
					if (jsons.length !== 1) throw new Error(jsons.length === 0 ? "no contiene ningún fichero .json" : "contiene más de un fichero .json")

					const fotos = []
					zip.forEach((ruta, entrada) => {
						const m = RE_FOTO_ZIP.exec(ruta)
						if (m && !entrada.dir) fotos.push({ uid: m[1], clau: m[2], nom: m[3], entrada })
					})

					return jsons[0].async("string").then((text) => {
						this.processarText(text, "«" + fitxer.name + "»")
						if (this.auditoriesLlegides) this.fotosZip = fotos
					})
				})
				.catch((e) => {
					console.log("Error llegint el zip:", e)
					this.reiniciar()
					this.error = "No se ha podido leer el fichero .zip: " + e.message
				})
		},

		// Llegeix el JSON (llista d'auditories o una sola) i el completa amb els camps nous de la plantilla
		processarText (text, origen) {
			this.reiniciar()

			let dades
			try {
				dades = JSON.parse(text)
			} catch (e) {
				this.error = "El contenido no es un JSON válido: " + e.message
				return
			}

			// Fitxer de totes les auditories (llista) o d'una sola (objecte)
			const llista = Array.isArray(dades) ? dades : [dades]
			const semblaAuditoria = (a) => esObjectePla(a) && (a.dadesCentre || a.instalacionsComunicacions || a.nomCentre !== undefined)
			if (llista.length === 0 || !llista.every(semblaAuditoria)) {
				this.error = "El fichero no contiene auditorías exportadas desde esta app."
				return
			}

			const plantillaAuditoria = this.$store.state.mAuditoria.auditoriaPlantilla
			const plantillaRack = this.$store.state.mAuditoria.rackPlantilla
			let afegits = 0
			llista.forEach((auditoria) => {
				afegits += completarAuditoria(auditoria, plantillaAuditoria, plantillaRack)
			})

			this.origen = origen
			this.campsAfegits = afegits
			this.auditoriesLlegides = llista
		},

		etiqueta (auditoria) {
			const dades = auditoria.dadesCentre || {}
			const nomCentre = dades.nomCentre || auditoria.nomCentre || "(sin nombre)"
			const data = dades.data || auditoria.data
			return nomCentre + (data ? "  —  " + data : "")
		},

		// Pregunta si s'afegeixen a les existents o si les substitueixen totes
		preguntarMode () {
			const n = this.auditoriesLlegides.length
			const actuals = this.auditoriesApp.length

			this.$q.dialog({
				title: n === 1 ? "Importar 1 auditoría" : "Importar " + n + " auditorías",
				message: "Ahora hay " + actuals + (actuals === 1 ? " auditoría" : " auditorías") + " en la app. ¿Qué quieres hacer?",
				options: {
					type: "radio",
					model: "afegir",
					items: [
						{ label: "Añadirlas a las auditorías existentes", value: "afegir" },
						{ label: "Sustituir TODAS las auditorías de la app", value: "substituir", color: "red-9" }
					]
				},
				cancel: true,
				persistent: true
			}).onOk((mode) => {
				if (mode !== "substituir" || actuals === 0) return this.ferImportacio(mode)

				// Substituir: segona confirmacio
				this.$q.dialog({
					title: "Sustituir todas las auditorías",
					message: "Se eliminarán las " + actuals + " auditorías actuales de la app y se sustituirán por las " + n + " del fichero. ¿Continuar?",
					ok: { label: "Sustituir", color: "red-9" },
					cancel: true,
					persistent: true
				}).onOk(() => this.ferImportacio(mode))
			})
		},

		ferImportacio (mode) {
			this.important = true
			const auditories = JSON.parse(JSON.stringify(this.auditoriesLlegides))
			const uidsOriginals = auditories.map((a) => a.uidAuditoria) // per saber on van les fotos del zip
			let copies = 0

			if (mode === "afegir") {
				// Si una auditoria ja existeix a l'app (mateix uid), s'afegeix com a copia amb un uid nou
				// (si no, compartirien les fotos i eliminar-ne una mouria les de totes dues)
				const uidsExistents = {}
				this.auditoriesApp.forEach((a) => { if (a.uidAuditoria) uidsExistents[a.uidAuditoria] = true })
				auditories.forEach((a) => {
					if (a.uidAuditoria && uidsExistents[a.uidAuditoria]) {
						delete a.uidAuditoria // la mutacio n'hi assigna un de nou
						copies++
					}
				})
				this.$store.dispatch("mAuditoria/actAfegirAuditories", auditories)
			} else {
				this.$store.dispatch("mAuditoria/actImportarAuditories", JSON.stringify(auditories))
			}

			// uid original (del fitxer) -> uid final a l'app (una copia n'ha rebut un de nou a la mutacio;
			// en substituir, l'objecte del store es un altre pero conserva el mateix uid)
			const uidsFinals = {}
			uidsOriginals.forEach((uidOriginal, i) => {
				if (uidOriginal) uidsFinals[uidOriginal] = auditories[i].uidAuditoria || uidOriginal
			})

			// Es desa de seguida al servidor i a localStorage; despres, les fotos del zip van a la cua d'enviament
			desarAuditories(this, { silenci: true }).then(() => this.encuarFotos(uidsFinals)).then((nFotos) => {
				this.important = false
				let missatge = (auditories.length === 1 ? "Importada 1 auditoría" : "Importadas " + auditories.length + " auditorías") +
					(mode === "afegir" ? " (añadidas a las existentes)." : " (sustituyendo todas las anteriores).")
				if (this.campsAfegits > 0) missatge += " Se han completado " + this.campsAfegits + " campos nuevos."
				const ambFotos = this.fotosZip !== null
				const textCopia = ambFotos ? " con sus fotos." : " sin sus fotos."
				if (copies === 1) missatge += " 1 ya existía en la app: se ha añadido como copia," + textCopia
				if (copies > 1) missatge += " " + copies + " ya existían en la app: se han añadido como copias," + textCopia
				if (nFotos > 0) missatge += " " + (nFotos === 1 ? "1 foto se está enviando" : nFotos + " fotos se están enviando") + " al servidor en segundo plano."

				this.$q.notify({
					color: "green-8",
					textColor: "white",
					message: missatge,
					position: "top",
					multiLine: true,
					timeout: 5000
				})
				this.$router.push({ path: "/" })
			})
		},

		// Posa les fotos del zip a la cua d'enviament (segon pla, amb reintents), conservant-ne el nom:
		// tornar a importar el mateix zip sobreescriu les mateixes fotos, sense duplicats. Retorna quantes n'ha posat.
		encuarFotos (uidsFinals) {
			const fotos = (this.fotosZip || []).filter((f) => uidsFinals[f.uid])
			return fotos.reduce((cadena, foto) => cadena.then((n) =>
				foto.entrada.async("blob")
					.then((blob) => this.$cuaFotos.afegir(uidsFinals[foto.uid], foto.clau, new Blob([blob], { type: "image/jpeg" }), foto.nom))
					.then(() => n + 1)
					.catch((e) => {
						console.log("No s'ha pogut afegir la foto " + foto.nom + ":", e)
						return n
					})
			), Promise.resolve(0))
		}
	}
}
</script>
