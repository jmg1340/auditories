<template>

	<div class="row items-center aud-fila" :class="{'text-grey': deshabilitat}">
		<div class="col-12 col-sm-4 col-md-3 aud-fila__etiqueta" @dblclick="posarValorANull">
			<q-icon
				v-if="help"
				name="info"
				size="xs"
				class="aud-fila__ajuda"
				color="blue-9"
				@click="construirHelp(help)"
				@dblclick.stop
			/>
			{{ etiqueta}}
			<!-- Boto de fotos (nomes a les preguntes marcades amb l'atribut `fotos`) -->
			<cmp_fotos v-if="ambFotos" nomesBoto :arrCamps="arrCamps" :prefix="prefixFotos" />
		</div>
		<div class="col-auto col-sm-3 aud-fila__control">
			<q-radio v-model="campTemplate" val=true label="Sí" color="primary" dense class="q-mr-md"  :disable="deshabilitat"/>
			<q-radio v-model="campTemplate" val=false label="No" color="primary" dense class="q-mr-md" :disable="deshabilitat"/>
		</div>
		<div class="col aud-fila__obs">
			<q-input v-model="campTemplate2" dense bg-color="blue-grey-1" color="primary" autogrow filled placeholder="Observaciones" :disable="deshabilitat"/>
		</div>

		<!-- Miniatures de les fotos de la pregunta -->
		<div v-if="ambFotos" class="col-12">
			<cmp_fotos nomesMiniatures :arrCamps="arrCamps" :prefix="prefixFotos" />
		</div>




		<q-dialog v-model="alertaHelp">
			<cmp_frasesHelp  :arrFrases="arrFrases" />
		</q-dialog>

	</div>


</template>

<style>
</style>

<script>
import cmp_frasesHelp from "../components/frasesHelp"
import cmp_fotos from "../components/fotos"
import {frasesHelp} from "../statics/js/_biblia.js"

export default {
	name: 'PageIndex',
	// fotos: atribut opcional. Sense valor (`fotos`) activa les fotos de la pregunta;
	// amb un text (p. ex. fotos="rack2") el fa servir de prefix de la clau.
	props: ['etiqueta', 'arrCamps', 'arrCampsDos', 'objRack', 'help', 'deshabilitat', 'fotos'],
	components: { cmp_frasesHelp, cmp_fotos },

	created () {
	
	},


	data () {
  	return {
  		_arrCamps: null,
  		_arrCampsDos: null,
			arrFrases: null,
			alertaHelp: false
  	}
	},

	methods : {
		// Retorna el valor de la ruta de propietats, o null si alguna propietat no existeix
		// (auditories creades amb una plantilla anterior)
		llegirValor: function (arrRuta) {
			let obj = (this.objRack !== undefined)
				? this.objRack
				: this.$store.state.mAuditoria.auditories[this.$store.state.mAuditoria.indexArrAuditories]
			for (const prop of arrRuta) {
				if (obj == null) return null
				obj = obj[prop]
			}
			return (obj === undefined) ? null : obj
		},

		posarValorANull: function(){
			this.$store.commit( 'mAuditoria/updateCamp', { arrProps: this.arrCamps, valor: null, objRack: this.objRack })
		},

		construirHelp: function (punt) {
			this.arrFrases = frasesHelp( punt )
			this.alertaHelp = true
		}

	},

	computed: {

		ambFotos () {
			return this.fotos !== undefined && this.fotos !== null && this.fotos !== false
		},

		prefixFotos () {
			return (typeof this.fotos === 'string' && this.fotos !== '') ? this.fotos : undefined
		},

		campTemplate: {
			get() {
				//debugger
				// console.log(this.arrCamps)
				this._arrCamps = eval(this.arrCamps)   // transforma string a array
				const valor = this.llegirValor(this._arrCamps)
				return  (valor == null) ? valor : valor.toString()

			},
			set (value) {

				switch (value){
					case "true": value = true; break;
					case "false": value = false; break;
				}

				this.$store.commit( 'mAuditoria/updateCamp', { arrProps: this.arrCamps, valor: value, objRack: this.objRack })
			}
		},
		campTemplate2: {
			get() {
				//debugger
				this._arrCampsDos = eval(this.arrCampsDos)   // transforma string a array
				return this.llegirValor(this._arrCampsDos)

			},
			set (value) {
				this.$store.commit( 'mAuditoria/updateCamp', { arrProps: this.arrCampsDos, valor: value, objRack: this.objRack })
			}
		},
	}
}
</script>
