<template>

	<div class="row items-center aud-fila" :class="{'text-grey': deshabilitat}">
		
		<div class="col-12 col-sm-4 col-md-3 aud-fila__etiqueta">
			<q-icon
				v-if="help"
				name="info"
				size="xs"
				class="aud-fila__ajuda"
				color="blue-9"
				@click="construirHelp(help)"
			/>
			{{ etiqueta }}
		</div>
		<div class="col-12 col-sm aud-fila__control">
			<q-input v-model="campTemplate" dense bg-color="blue-grey-1" color="primary" autogrow filled :disable="deshabilitat" />
		</div>
	
	
	
		<q-dialog v-model="alertaHelp">
			<cmp_frasesHelp  :arrFrases="arrFrases" />
		</q-dialog>
	
	
	
	</div>


</template>

<style scope>
	.borde {
		border: 2px solid red;
	}
</style>

<script>
import cmp_frasesHelp from "../components/frasesHelp"
import {frasesHelp} from "../statics/js/_biblia.js"

export default {
	name: 'PageIndex',
	props: ['etiqueta', 'arrCamps', 'objRack', 'help', 'deshabilitat' ],
	components: { cmp_frasesHelp },

	created() {
	},

	data () {
  	return {
			desactivat: false,
  		_arrCamps: null,
			arrFrases: null,
			alertaHelp: false	  	
  	}
	},

	methods: {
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
					return eval("this.objRack['" + this._arrCamps.join("']['") + "']")
				}
				return eval("this.$store.state.mAuditoria.auditories[this.$store.state.mAuditoria.indexArrAuditories]['" + this._arrCamps.join("']['") + "']")

			},
			set (value) {
				this.$store.commit( 'mAuditoria/updateCamp', { arrProps: this.arrCamps, valor: value, objRack: this.objRack })
			}
		},
	}
}
</script>
