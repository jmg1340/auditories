<template>
	<!-- Boto de la capçalera per entrar/sortir de pantalla completa (nomes al mobil, si el navegador ho permet) -->
	<q-btn
		v-if="disponible"
		flat
		dense
		round
		:icon="$q.fullscreen.isActive ? 'fullscreen_exit' : 'fullscreen'"
		:aria-label="$q.fullscreen.isActive ? 'Salir de pantalla completa' : 'Pantalla completa'"
		@click="canviar"
	/>
</template>

<script>
import { pantallaCompletaDisponible, activarPantallaCompleta, desactivarPantallaCompleta } from "../js/pantallaCompleta"

export default {
	name: "BotoPantallaCompleta",

	data () {
		return {
			disponible: pantallaCompletaDisponible()
		}
	},

	methods: {
		canviar () {
			if (this.$q.fullscreen.isActive) desactivarPantallaCompleta()
			else activarPantallaCompleta()
		}
	}
}
</script>
