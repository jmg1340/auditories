<template>
	
	<q-card-section 
			class="col-11 text-h5 text-white text-center bg-red-10 q-mb-md" >
			
			<q-icon
				v-if="help"
				dense
				name="info"
				flat
				rounded
				@click="construirHelp(help)"
				class="q-mr-xs"
				color="blue-4"
			/>
			
			
			{{ titol }}

			<!-- Fotos de l'apartat (nomes si te l'atribut fotos="clau") -->
			<cmp_fotos v-if="fotos" nomesBoto :clau="fotos" colorBoto="white" />
			<cmp_fotos v-if="fotos" nomesMiniatures :clau="fotos" class="text-left" />

		<q-dialog v-model="alertaHelp">
			<cmp_frasesHelp  :arrFrases="arrFrases" />
		</q-dialog>




	</q-card-section>

</template>

<style scope>
	.q-card__section--vert{
		padding: 3px;
	}
</style>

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
