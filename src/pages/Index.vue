<template>
  <q-page class="q-pa-md">

	<div class="columns items-center">
	    <q-table
	      title="Auditorías"
	      :data="auditories"
	      :columns="columns"
	      row-key="_id"
	      :pagination.sync="pagination"
	      width="75%"
	      :filter="filter"
	      flat
	      class="aud-taula"
	    >
	      <template v-slot:top-right>

	        <!-- recuadre text a buscar -->
<!--
	        <q-input dense debounce="300" dense v-model="filter" placeholder="text a buscar" class="q-mr-lg">
	          <template v-slot:append>
	            <q-icon name="search" />
	          </template>
	        </q-input>

	        <q-space />
 -->


	        <!-- boto nova auditoria -->
	        <q-btn
	          color="primary"
	          icon="add"
	          label="Nueva auditoría"
	          unelevated
	          no-caps
	          @click="novaAuditoria" />

	      </template>


	      <!-- Clicant la fila s'obre l'auditoria per editar-la -->
	      <q-tr slot="body" slot-scope="props" :props="props" class="aud-taula__fila" @click.native="editarAuditoria(props.row)">

	        <!-- columna data -->
	        <q-td key="data" :props="props">
	          {{ props.row.dadesCentre.data }}
	        </q-td>

	        <!-- columna centre -->
	        <q-td key="centre" :props="props">
	          {{ props.row.dadesCentre.nomCentre }}
	        </q-td>

	        <!-- columna amb el boto eliminar (.stop: que no obri l'auditoria) -->
	        <q-td key="idAuditoria" :props="props" >
	          <q-btn size="sm" round flat color="negative" icon="delete_outline" @click.stop="eliminarAuditoria(props.row)" aria-label="Eliminar auditoría" />
	        </q-td>

	      </q-tr>

	    </q-table>

	</div>

  </q-page>
</template>

<style>
</style>

<script>
import { carregarAuditories } from "../js/carregarAuditories"

export default {
	name: 'PageIndex',

	created () {
		this.loadAuditories().then(() => {
			// this.comprovarExistenciaNovesPropietats ()
		}).catch ( (e) => {
			console.log("Hi ha hagut algun error a comprovarExistenciaNovesPropietats")
			console.log(e)
		})
	},


	data () {
	  	return {
	  		//auditories: [],

	  		filter: "",
			pagination: {
				sortBy: 'data',
				descending: true,	// més recents primer
				page: 1,
				rowsPerPage: 15 // 0 means all rows
			},

			columns:[
				{
					name: 'data',
					required: true,
					label: 'FECHA',
					align: 'center',
					field: row => row.dadesCentre.data,
					sortable: true,
					// normalitza YYYY-MM-DD / YYYY/MM/DD; les auditories sense data es consideren les més noves
					sort: (a, b) => {
						const A = a ? String(a).replace(/-/g, '/') : '9999/99/99'
						const B = b ? String(b).replace(/-/g, '/') : '9999/99/99'
						return A < B ? -1 : (A > B ? 1 : 0)
					},
					//classes: 'my-class',
					style: 'width: 20%'
				},

				{
					name: 'centre',
					required: true,
					label: 'CENTRO',
					align: 'left',
					field: row => row.dadesCentre.nomCentre,
					sortable: true,
					//classes: 'my-class',
					style: 'width: 50pxx'
				},

				{
					name: 'idAuditoria',
					required: true,
					label: '',
					align: 'left',
					field: 'idAuditoria',
					sortable: false,
					//classes: 'my-class',
					style: 'width: 10%'
				}
			]
		}

  	},

  	methods : {
  		loadAuditories: function() {
  			// Del servidor o, si no respon, de localStorage (src/js/carregarAuditories.js)
  			return carregarAuditories(this)
  		},

  		comprovarExistenciaNovesPropietats: function() {
  		},

  		editarAuditoria: function(row) {
  			this.$store.dispatch("mAuditoria/actEditarAuditoria", row.idAuditoria)
  			this.$router.push({ path: "/auditoria/informacio" })
  		},

  		eliminarAuditoria: function(row) {
	      this.$q.dialog({
	        dark: true,
	        title: 'Confirmar',
	        message: 'Eliminar auditoria del centre ' + row.dadesCentre.nomCentre.toUpperCase() + ' ?',
	        cancel: true,
	        persistent: true
	      }).onOk(() => {
	        // Les fotos de l'auditoria es mouen a dades/fotos_eliminades/ del servidor (no s'esborren)
	        // i es descarten les que encara estaven pendents d'enviar
	        if ( row.uidAuditoria ) this.$cuaFotos.eliminarAuditoria(row.uidAuditoria)
	        this.$store.dispatch("mAuditoria/actEliminarAuditoria", row.idAuditoria)
	      }).onCancel(() => {
	        console.log('>>>> Cancel')
	      })

  		},

  		novaAuditoria: function () {
  			this.$store.dispatch("mAuditoria/actNovaAuditoria")
  			//debugger
  			this.$router.push({ path: "/auditoria/informacio" })
  		}
  	},

  	computed: {
  		auditories: function() {
  			return this.$store.state.mAuditoria.auditories.map( function(element, index){
					
					element.idAuditoria = index
					
					// let dd = element.data.getDate()
  				// let mm = element.data.getMonth()
  				// let yy = element.data.getFullYear()

  				// if (dd < 10) dd = '0' + dd;
  				// if (mm < 10) mm = '0' + mm;

  				// element.data = yy + "/" +  mm + "/" + dd

					return element
			  })
  		},

  		carregarAuditories: function() {
  			return this.$store.state.mAuditoria.carregarAuditories
  		},

/* 
  		auditoriesCampCalculat: function() {
  			this.auditories.forEach((obj, index, array) => {

  				let dd = obj.data.getDate()
  				let mm = obj.data.getMonth()
  				let yy = obj.data.getFullYear()

  				if (dd < 10) dd = '0' + dd;
  				if (mm < 10) mm = '0' + mm;

  				obj.data = yy + "/" +  mm + "/" + dd

  				array[index] = obj

  			})

  			return this.auditories
			}
 */			


  	}
}
</script>
