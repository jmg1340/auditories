<template>
	<!--
		Codi QR per obrir l'app al mobil.
		Les adreces les dona el servidor del portatil (GET /api/xarxa) en el moment d'obrir el dialeg:
		si el portatil canvia de xarxa, el QR mostra la IP nova.
		Us: <cmp_qrMobil v-model="obert" />
	-->
	<q-dialog :value="value" @input="$emit('input', $event)" @show="carregar">
		<q-card class="qr-mobil">
			<q-card-section class="row items-center q-pb-none">
				<div class="text-h6">Abrir en el móvil</div>
				<q-space />
				<q-btn icon="close" flat round dense v-close-popup />
			</q-card-section>

			<q-card-section v-if="carregant" class="text-center q-py-xl">
				<q-spinner size="40px" color="primary" />
			</q-card-section>

			<q-card-section v-else-if="adreces.length === 0" class="text-negative">
				<q-icon name="wifi_off" size="sm" class="q-mr-xs" />
				{{ error || "No se ha encontrado ninguna dirección de red del ordenador." }}
			</q-card-section>

			<template v-else>
				<q-card-section class="text-center">
					<div class="qr-mobil__codi" v-html="svgQR" />
					<div class="text-subtitle1 text-weight-bold q-mt-sm">{{ seleccionada.url }}</div>
					<div class="text-caption text-grey-7">
						Escanea el código con la cámara del móvil. El móvil tiene que estar en la misma red wifi que el ordenador.
					</div>
				</q-card-section>

				<!-- Si l'ordinador te mes d'una xarxa (wifi, cable, VPN...), es pot triar quina fer servir -->
				<q-card-section v-if="adreces.length > 1" class="q-pt-none">
					<div class="text-caption text-grey-7 q-mb-xs">El ordenador tiene varias redes. Si el móvil no la abre, prueba con otra:</div>
					<q-btn-toggle
						v-model="index"
						:options="adreces.map((a, i) => ({ label: a.adreca + ' (' + a.interficie + ')', value: i }))"
						no-caps
						unelevated
						spread
						class="qr-mobil__xarxes"
						toggle-color="primary"
						color="grey-2"
						text-color="grey-9"
					/>
				</q-card-section>

				<q-card-section v-if="avis" class="q-pt-none text-caption text-orange-10">
					<q-icon name="info" class="q-mr-xs" />{{ avis }}
				</q-card-section>
			</template>
		</q-card>
	</q-dialog>
</template>

<style>
	.qr-mobil {
		width: 360px;
		max-width: 92vw;
	}
	.qr-mobil__codi svg {
		width: 240px;
		height: 240px;
		display: block;
		margin: 0 auto;
	}
	.qr-mobil__xarxes {
		flex-direction: column;
	}
</style>

<script>
import qrcode from "qrcode-generator"

export default {
	name: "QrMobil",

	props: ["value"],

	data () {
		return {
			carregant: false,
			adreces: [],
			index: 0,
			error: "",
			avis: ""
		}
	},

	computed: {
		seleccionada () {
			return this.adreces[this.index] || this.adreces[0]
		},

		svgQR () {
			if (!this.seleccionada) return ""
			const qr = qrcode(0, "M") // 0: mida automatica; M: correccio d'errors mitjana
			qr.addData(this.seleccionada.url)
			qr.make()
			return qr.createSvgTag({ cellSize: 6, margin: 2, scalable: true })
		}
	},

	methods: {
		// Demana al servidor les adreces de xarxa d'ara mateix
		carregar () {
			this.carregant = true
			this.error = ""
			this.avis = ""
			this.index = 0
			this.adreces = []
			this.$axios.get("/api/xarxa", { params: { t: Date.now() } })
				.then((resposta) => {
					const dades = resposta.data
					// Un servidor antic (sense /api/xarxa) retorna l'index.html de l'app
					if (!dades || !Array.isArray(dades.adreces)) throw new Error("El servidor no da las direcciones de red")
					this.adreces = dades.adreces
				})
				.catch((e) => {
					console.log("No s'han pogut obtenir les adreces de xarxa:", e)
					// Si l'app ja s'ha obert per una IP (no localhost), aquesta adreca ja serveix per al mobil
					const host = window.location.hostname
					if (host && host !== "localhost" && host !== "127.0.0.1") {
						this.adreces = [{ adreca: host, interficie: "esta página", url: window.location.origin }]
						this.avis = "Se muestra la dirección de esta página. Para detectar la IP del ordenador hay que reiniciar el servidor (PM2)."
					} else {
						this.error = "No se ha podido obtener la IP del ordenador. Reinicia el servidor de la app (PM2) y vuelve a intentarlo."
					}
				})
				.then(() => { this.carregant = false })
		}
	}
}
</script>
