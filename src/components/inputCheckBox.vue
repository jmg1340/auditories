<template>


	<q-checkbox v-model="campTemplate" :label="etiqueta" color="primary" dense class="aud-check" />


</template>

<style>
</style>

<script>
export default {
	name: 'PageIndex',

	props: ['etiqueta', 'arrCamps', 'objRack'],


	created () {
	},


	data () {
	  	return {
	  		_arrCamps: null,
	  	}
  	},

  	computed: {
			campTemplate: {
				get() {

					// this._arrCamps = eval(this.objProps.arrCamp)   // transforma string a array
					// if (this.objRack !== undefined ){
					// 	return eval("this.objRack['" + this._arrCamps.join("']['") + "']")
					// }
					// return eval("this.$store.state.mAuditoria.auditories[this.$store.state.mAuditoria.indexArrAuditories]['" + this._arrCamps.join("']['") + "']")

					this._arrCamps = eval(this.arrCamps)   // transforma string a array
					let valor
					if (this.objRack !== undefined ){
						valor = eval("this.objRack['" + this._arrCamps.join("']['") + "']")
					} else {
						valor = eval("this.$store.state.mAuditoria.auditories[this.$store.state.mAuditoria.indexArrAuditories]['" + this._arrCamps.join("']['") + "']")
					}
					// q-checkbox mostra null com a "indeterminat" (quadrat ple). Un camp sense valor
					// (null, de plantilles anteriors) es mostra com a desmarcat, igual que al PDF.
					return valor === true || valor === "true"

				},
				set (value) {
					// this.$store.commit( 'mAuditoria/updateCamp', { arrProps: "['" + this.objProps.arrCamp.join("', '") + "']", valor: value, objRack: this.objRack })
					this.$store.commit( 'mAuditoria/updateCamp', { arrProps: this.arrCamps, valor: value, objRack: this.objRack })


				}
			},
  	}
}
</script>
