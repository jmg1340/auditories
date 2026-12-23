<template>

	<!-- Capçalera de subapartat. El slot (opcional) es pinta a la dreta: botons "Frases", etc. -->
	<div class="aud-titol2">
		<div class="aud-titol__fila">
			<q-icon
				v-if="help"
				name="info"
				size="xs"
				class="cursor-pointer q-mr-xs"
				color="blue-9"
				@click="construirHelp(help)"
			/>

			<div class="aud-titol__text">{{ titol }}</div>

			<!-- Fotos de l'apartat (nomes si te l'atribut fotos="clau") -->
			<cmp_fotos v-if="fotos" nomesBoto :clau="fotos" colorBoto="red-9" class="q-ml-xs" />

			<q-space />

			<div v-if="titol=='RACKS'" class="row items-center no-wrap q-ml-sm">
				<span class="aud-titol__comptador">{{ numRacks }} / 3</span>
				<q-btn
					dense
					unelevated
					no-caps
					size="sm"
					icon="add"
					label="Añadir rack"
					@click="afegirRack"
					class="q-ml-sm q-px-sm"
					color="primary"
				/>
			</div>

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

	// fotos: clau de les fotos de l'apartat (p. ex. fotos="apartat__sala__SAI")
	props: ['titol', 'help', 'fotos'],

	created () {
	},


	data () {
	  	return {
				arrFrases: null,
				alertaHelp: false	  	}
  	},

	computed: {
		numRacks: function() {
			return this.$store.state.mAuditoria.auditories[this.$store.state.mAuditoria.indexArrAuditories].instalacionsComunicacions.sala.racks.length
		},
	},

	methods: {
		afegirRack: function() {
			if (this.numRacks < 3 ) {
				this.$store.dispatch("mAuditoria/actAfegirRack")
			} else {
				this.$q.notify({
					color: "red-8",
					textColor: "white",
					message: "No se permiten más de 3 racks",
					position: "top",
					multiLine: true,
					timeout: 1000
				})
			}
		},

		construirHelp: function (punt) {
			this.arrFrases = frasesHelp( punt )
			this.alertaHelp = true
		}

	},

		// eliminarRack: function() {
		// 	this.$store.dispatch("mAuditoria/actEliminarRack")
		// },



}
</script>
