<template>
	<q-page class="q-pa-md">
		<div class="column items-center">
			<div style="width: 100%; max-width: 800px">

				<div class="text-center q-mb-lg text-h5">IMPORTAR</div>

				<!-- 1. ORIGEN: FITXER .json (o contingut enganxat) -->
				<q-card class="q-pa-md">
					<div class="text-subtitle1 text-weight-medium q-mb-sm">1. Selecciona el fichero JSON exportado</div>

					<q-file
						v-model="fitxer"
						accept=".json,application/json"
						label="Fichero .json (todas las auditorías o una sola)"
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
		},

		llegirFitxer (fitxer) {
			this.reiniciar()
			if (!fitxer) return

			const lector = new FileReader()
			lector.onload = () => this.processarText(lector.result, "«" + fitxer.name + "»")
			lector.onerror = () => { this.error = "No se ha podido leer el fichero." }
			lector.readAsText(fitxer, "utf-8")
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

			// Es desa de seguida al servidor i a localStorage
			desarAuditories(this, { silenci: true }).then(() => {
				this.important = false
				let missatge = (auditories.length === 1 ? "Importada 1 auditoría" : "Importadas " + auditories.length + " auditorías") +
					(mode === "afegir" ? " (añadidas a las existentes)." : " (sustituyendo todas las anteriores).")
				if (this.campsAfegits > 0) missatge += " Se han completado " + this.campsAfegits + " campos nuevos."
				if (copies === 1) missatge += " 1 ya existía en la app: se ha añadido como copia, sin sus fotos."
				if (copies > 1) missatge += " " + copies + " ya existían en la app: se han añadido como copias, sin sus fotos."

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
		}
	}
}
</script>
