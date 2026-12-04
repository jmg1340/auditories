<template>
  <q-page class="q-pa-md q-gutter-md">
    <div class="column text-center q-mb-lg text-h5">EXPORTAR</div>

    <q-card class="row justify-around q-pa-md bg-orange-1">
      <q-btn dense @click="exportar" noCaps class="q-ml-sm" color="blue-10">EXPORTAR {{ hiHaSeleccio ? 'auditoría' : 'auditorías' }} a '{{ nomFitxer }}'</q-btn>
      <q-btn dense @click="copiar" noCaps class color="blue-10">COPIAR auditorías a portapapeles</q-btn>
    </q-card>

    <!-- <div class="column q-gutter-md"> -->

    <q-card>
      <q-card-section class="text-h6 text-bold">
        Mostrar datos pelados
      </q-card-section>
      <q-card-section>
        <q-select dense  standout v-model="index"
          :options="opcionsDesplegable" 
          option-value="valor"
          option-label="etiqueta"
          emit-value
          map-options
          label="Seleccionar auditoría" />

        <pre>{{ dades }}</pre>   
      </q-card-section>
    </q-card>

    <!-- </div> -->
  </q-page>
</template>

<style>
</style>

<script>
import { copyToClipboard } from "quasar";
import { exportFile } from "quasar";

export default {
  name: "PageExportar",

  created() {},

  data() {
    return {
      index: "",
      // esJSONstringify: false,
      dadesImportacio: ""
    };
  },

  methods: {
    copiar: function() {
      copyToClipboard(this.dades)
        .then(() => {
          this.$q.notify({
            color: "green-10",
            textColor: "white",
            message: "copiat al porta-retalls",
            position: "top",
            multiLine: true,
            timeout: 1000
          });
        })
        .catch(() => {
          // fail
        });
    },

    // Exporta l'auditoria seleccionada al desplegable o, si no n'hi ha cap, totes
    exportar: function() {
      const dadesExportar = this.hiHaSeleccio ? this.arrAuditories[parseInt(this.index)] : this.arrAuditories
      const status = exportFile(this.nomFitxer, JSON.stringify(dadesExportar));

      if (status === true) {
        // browser allowed it
      } else {
        // browser denied it
        console.log("Error: " + status);
      }
    },



  },

  computed: {
		arrAuditories: function(){
			return this.$store.state.mAuditoria.auditories
		},

		// Hi ha una auditoria concreta seleccionada al desplegable ("todas las auditorias" es "")
		hiHaSeleccio: function() {
			return this.index !== "" && this.index !== null && this.arrAuditories[parseInt(this.index)] !== undefined
		},

		// auditorias.json, o auditoria_<centre>_<data>.json si n'hi ha una de seleccionada
		nomFitxer: function() {
			if (!this.hiHaSeleccio) return "auditorias.json"
			const auditoria = this.arrAuditories[parseInt(this.index)]
			const dades = auditoria.dadesCentre || {}
			const parts = [dades.nomCentre || auditoria.nomCentre || "sin_nombre", dades.data || auditoria.data || ""]
			const nom = parts.filter((p) => p).join("_")
				.normalize("NFD").replace(/[̀-ͯ]/g, "") // treu accents
				.replace(/[^A-Za-z0-9_-]+/g, "_")
				.replace(/^_+|_+$/g, "")
			return "auditoria_" + nom + ".json"
		},
		
		dades: function() {
      let varDades;
      // if (this.novesPropietats) {
      // 	varDades = this.dadesAmbNovesProps().slice(0)
      // } else {
      // varDades = this.$store.state.mAuditoria.auditories;
      // }

      if (this.index.length != 0) {
        varDades = this.arrAuditories[parseInt(this.index)];
      }else{
				varDades = this.arrAuditories;
			}

      if (this.esJSONstringify) varDades = JSON.stringify(varDades);

      return varDades;
		},
		
		opcionsDesplegable: function() {
			
			let arrDespl = this.arrAuditories.map( function(element, index, array){
				// Nom del centre i data son a dadesCentre (les auditories antigues, v13, els tenien al primer nivell)
				const dades = element.dadesCentre || {}
				const nomCentre = dades.nomCentre || element.nomCentre || "(sin nombre)"
				const data = dades.data || element.data
				return {
					etiqueta: nomCentre + (data ? "  —  " + data : ""),
					valor: index
				}
			})

			arrDespl.unshift({etiqueta: "todas las auditorias", valor: ""})
			return arrDespl
		}


  }
};
</script>
