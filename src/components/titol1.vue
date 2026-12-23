<template>

	<!-- Capçalera d'apartat principal. El slot (opcional) es pinta a la dreta: botons "Frases", etc. -->
	<div class="aud-titol1">
		<div class="aud-titol__fila">
			<q-icon
				v-if="help"
				name="info"
				size="sm"
				class="cursor-pointer q-mr-sm"
				color="white"
				@click="construirHelp(help)"
			/>

			<div class="aud-titol__text">{{ titol }}</div>

			<!-- Fotos de l'apartat (nomes si te l'atribut fotos="clau") -->
			<cmp_fotos v-if="fotos" nomesBoto :clau="fotos" colorBoto="white" class="q-ml-xs" />

			<q-space />
			<div v-if="$slots.default" class="aud-titol__accions"><slot /></div>
		</div>

		<cmp_fotos v-if="fotos" nomesMiniatures :clau="fotos" />

		<q-dialog v-model="alertaHelp">
			<cmp_frasesHelp  :arrFrases="arrFrases" />
		</q-dialog>
	</div>

</template>

<script>
import cmp_frasesHelp from "../components/frasesHelp"
import cmp_fotos from "../components/fotos"
import {frasesHelp} from "../statics/js/_biblia.js"

export default {
	name: 'PageIndex',

	components: { cmp_frasesHelp, cmp_fotos },

	// fotos: clau de les fotos de l'apartat (p. ex. fotos="apartat__llocsTreball")
	props: ['titol', 'help', 'fotos'],

	created () {
	},


	data () {
	  	return {
				arrFrases: null,
				alertaHelp: false
	  	}
  	},

	methods : {
		construirHelp: function (punt) {
			this.arrFrases = frasesHelp( punt )
			this.alertaHelp = true
		}

	},

}
</script>
