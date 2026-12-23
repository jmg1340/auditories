<template>

	<div class="row items-center aud-fila">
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
		</div>
		<div class="col-12 col-sm aud-fila__control">
			<q-radio v-model="campTemplate" val=true :label="etiqV" color="primary" dense class="q-mr-md"/>
			<q-radio v-model="campTemplate" val=false :label="etiqF" color="primary" dense class="q-mr-md" />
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
import {frasesHelp} from "../statics/js/_biblia.js"


export default {
	name: 'PageIndex',

	props: ['etiqueta', 'arrCamps', 'etiqV', 'etiqF', 'objRack', 'help', 'deshabilitat'],

	components: { cmp_frasesHelp },

	created () {
	},


	data () {
	  	return {
				desactivat: false,
	  		_arrCamps: null,
				arrFrases: null,
				alertaHelp: false
	  	}
  	},

	methods : {
		posarValorANull: function(){
			this.$store.commit( 'mAuditoria/updateCamp', { arrProps: this.arrCamps, valor: null, objRack: this.objRack })
		},

		construirHelp: function (punt) {
			this.arrFrases = frasesHelp( punt )
			this.alertaHelp = true
		}


	},

	computed: {

		campTemplate: {
			get() {
				//debugger
				this._arrCamps = eval(this.arrCamps)   // transforma string a array
				//console.log("this.objRack: " + this.objRack)
				if (this.objRack !== undefined ){
					const valor = eval("this.objRack['" + this._arrCamps.join("']['") + "']")
					return  (valor == null) ? valor : valor.toString()
				}
				// return eval("this.$store.state.mAuditoria.auditories[this.$store.state.mAuditoria.indexArrAuditories]['" + this._arrCamps.join("']['") + "']").toString()
				const valor =  eval("this.$store.state.mAuditoria.auditories[this.$store.state.mAuditoria.indexArrAuditories]['" + this._arrCamps.join("']['") + "']")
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
	}

}
</script>
