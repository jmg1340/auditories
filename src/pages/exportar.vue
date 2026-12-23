<template>
  <q-page class="q-pa-md q-gutter-md">
    <div class="column text-center q-mb-lg text-h5">{{ modeUnaAuditoria ? 'EXPORTAR AUDITORÍA' : 'EXPORTAR' }}</div>

    <!-- Opcio "Exportar esta auditoría" (/exportar?auditoria=<uid>): nomes l'auditoria activa, sense desplegable -->
    <q-card v-if="modeUnaAuditoria" class="q-pa-md">
      <div v-if="hiHaSeleccio" class="row items-center no-wrap">
        <q-icon name="assignment" size="md" color="primary" class="q-mr-md" />
        <div>
          <div class="text-subtitle1 text-weight-bold">{{ etiquetaAuditoria(arrAuditories[parseInt(index)]) }}</div>
          <div class="text-caption text-grey-7">Solo se exporta esta auditoría</div>
        </div>
      </div>
      <div v-else-if="auditoriaNoTrobada" class="text-negative">
        <q-icon name="error_outline" class="q-mr-xs" />No se ha encontrado la auditoría seleccionada.
      </div>
      <div v-else class="text-grey-7">
        <q-spinner class="q-mr-sm" />Cargando la auditoría...
      </div>
    </q-card>

    <q-card class="row justify-around items-center q-pa-md bg-orange-1">
      <div class="column items-center">
        <q-btn dense @click="exportar" noCaps class="q-ml-sm" color="blue-10" :loading="exportant" :disable="exportant || senseAuditoria">EXPORTAR {{ hiHaSeleccio || modeUnaAuditoria ? 'auditoría' : 'auditorías' }} a '{{ nomFitxerFinal }}'</q-btn>
        <!-- Amb fotos: .zip amb el JSON i les fotos del servidor (fotos/<uidAuditoria>/<clau>/<nom>.jpg) -->
        <q-checkbox v-model="incloureFotos" dense label="Incluir fotos (.zip)" class="q-mt-sm" :disable="exportant" />
        <div v-if="progres" class="text-caption text-grey-8 q-mt-xs">{{ progres }}</div>
      </div>
      <q-btn dense @click="copiar" noCaps class color="blue-10" :disable="senseAuditoria">COPIAR {{ hiHaSeleccio || modeUnaAuditoria ? 'auditoría' : 'auditorías' }} a portapapeles</q-btn>
    </q-card>

    <!-- Dades JSON que s'exporten. El desplegable nomes surt a l'opcio "Exportar" del menu general -->
    <q-card>
      <q-card-section>
        <q-select v-if="!modeUnaAuditoria" dense standout v-model="index"
          :options="opcionsDesplegable"
          option-value="valor"
          option-label="etiqueta"
          emit-value
          map-options
          label="Seleccionar auditoría" />

        <pre v-if="!senseAuditoria">{{ dades }}</pre>
      </q-card-section>
    </q-card>
  </q-page>
</template>

<style>
</style>

<script>
import { copyToClipboard } from "quasar";
import { exportFile } from "quasar";
import JSZip from "jszip";
import { carregarAuditories } from "../js/carregarAuditories";

export default {
  name: "PageExportar",

  created() {},

  watch: {
    // /auditoria/exportar (opcio "Exportar esta auditoría" del menu de l'auditoria, dins d'AuditoriaLayout):
    // nomes l'auditoria activa. A /exportar (menu general) es torna a "todas las auditorias".
    // Es vigila (i no n'hi ha prou amb created()) perque Vue pot reaprofitar la pagina en canviar de ruta.
    uidObjectiu: {
      immediate: true,
      handler(uid) {
        this.auditoriaNoTrobada = false;
        this.index = "";
        if (!uid) return;
        carregarAuditories(this).then(() => {
          const index = this.arrAuditories.findIndex((a) => a && a.uidAuditoria === uid);
          if (index >= 0) this.index = index;
          else this.auditoriaNoTrobada = true;
        });
      }
    }
  },

  data() {
    return {
      index: "",
      incloureFotos: true,
      exportant: false,
      progres: "",
      auditoriaNoTrobada: false,
      // esJSONstringify: false,
      dadesImportacio: ""
    };
  },

  methods: {
    copiar: function() {
      // dades es un objecte (o una llista): es copia com a JSON, igual que el fitxer exportat
      copyToClipboard(JSON.stringify(this.dades, null, 2))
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

    // Exporta l'auditoria seleccionada al desplegable o, si no n'hi ha cap, totes.
    // Amb "Incluir fotos": un .zip amb el mateix JSON i les fotos de cada auditoria.
    exportar: function() {
      const dadesExportar = this.hiHaSeleccio ? this.arrAuditories[parseInt(this.index)] : this.arrAuditories
      const json = JSON.stringify(dadesExportar)

      if (!this.incloureFotos) {
        this.desarFitxer(this.nomFitxer, json, "application/json")
        return
      }

      const auditories = Array.isArray(dadesExportar) ? dadesExportar : [dadesExportar]
      const zip = new JSZip()
      zip.file(this.nomFitxer, json)

      this.exportant = true
      this.progres = "Buscando fotos..."
      this.afegirFotos(zip, auditories)
        .then((nFotos) => {
          this.progres = "Generando el fichero .zip..."
          return zip.generateAsync({ type: "blob", compression: "STORE" }).then((blob) => {
            this.desarFitxer(this.nomFitxerZip, blob, "application/zip")
            this.avisarPendents(auditories, nFotos)
          })
        })
        .catch((e) => {
          console.log("Error exportant amb fotos:", e)
          this.$q.notify({
            color: "red-8",
            textColor: "white",
            message: "No se han podido obtener las fotos del servidor. Puedes exportar sin fotos (desmarca «Incluir fotos»).",
            position: "top",
            multiLine: true,
            timeout: 5000
          })
        })
        .then(() => {
          this.exportant = false
          this.progres = ""
        })
    },

    // Afegeix al zip les fotos del servidor de les auditories (fotos/<uid>/<clau>/<nom>). Retorna quantes n'ha afegit.
    afegirFotos: function(zip, auditories) {
      const uids = auditories.map((a) => a && a.uidAuditoria).filter((u) => u)

      // 1. Llista de fotos de cada auditoria: GET /api/fotos?auditoria=<uid> -> { clau: [noms] }
      const fotos = []
      return uids.reduce((cadena, uid) => cadena.then(() =>
        this.$axios.get("/api/fotos?auditoria=" + encodeURIComponent(uid)).then((resposta) => {
          const dades = resposta.data
          if (!dades || typeof dades !== "object" || Array.isArray(dades)) throw new Error("Resposta inesperada del servidor")
          Object.keys(dades).forEach((clau) => {
            (dades[clau] || []).forEach((nom) => fotos.push({ uid, clau, nom }))
          })
        })
      ), Promise.resolve())
        // 2. Descarrega de cada foto, d'una en una
        .then(() => fotos.reduce((cadena, foto, i) => cadena.then(() => {
          this.progres = "Fotos " + (i + 1) + " / " + fotos.length
          return this.$axios.get(this.$cuaFotos.urlFotoServidor(foto.uid, foto.clau, foto.nom), { responseType: "arraybuffer" })
            .then((resposta) => {
              zip.file("fotos/" + foto.uid + "/" + foto.clau + "/" + foto.nom, resposta.data)
            })
        }), Promise.resolve()))
        .then(() => fotos.length)
    },

    // Avisa si hi ha fotos d'aquestes auditories que encara no han arribat al servidor (no s'han inclos)
    avisarPendents: function(auditories, nFotos) {
      const uids = {}
      auditories.forEach((a) => { if (a && a.uidAuditoria) uids[a.uidAuditoria] = true })
      const pendents = this.$cuaFotos.estat.pendents.filter((p) => uids[p.uid]).length
      let missatge = (nFotos === 1 ? "Exportada 1 foto" : "Exportadas " + nFotos + " fotos") + " junto con los datos."
      if (pendents > 0) missatge += " " + (pendents === 1 ? "1 foto pendiente de enviar no se incluye." : pendents + " fotos pendientes de enviar no se incluyen.")
      this.$q.notify({
        color: pendents > 0 ? "orange-9" : "green-8",
        textColor: "white",
        message: missatge,
        position: "top",
        multiLine: true,
        timeout: 4000
      })
    },

    // "Centre  —  data". Nom del centre i data son a dadesCentre (les auditories antigues, v13, els tenien al primer nivell)
    etiquetaAuditoria: function(auditoria) {
      const dades = auditoria.dadesCentre || {}
      const nomCentre = dades.nomCentre || auditoria.nomCentre || "(sin nombre)"
      const data = dades.data || auditoria.data
      return nomCentre + (data ? "  —  " + data : "")
    },

    desarFitxer: function(nom, dades, tipus) {
      const status = exportFile(nom, dades, tipus);
      if (status !== true) {
        // browser denied it
        console.log("Error: " + status);
      }
    },



  },

  computed: {
		arrAuditories: function(){
			return this.$store.state.mAuditoria.auditories
		},

		// Opcio "Exportar esta auditoría" del menu de l'auditoria: nomes aquella, sense poder-ne triar d'altres
		modeUnaAuditoria: function() {
			return this.$route.path === "/auditoria/exportar"
		},

		// uid de l'auditoria activa (nomes en mode d'una sola auditoria)
		uidObjectiu: function() {
			if (!this.modeUnaAuditoria) return null
			const mA = this.$store.state.mAuditoria
			const activa = mA.indexArrAuditories === null ? null : mA.auditories[mA.indexArrAuditories]
			return activa ? activa.uidAuditoria : null
		},

		// En mode d'una sola auditoria, mentre no s'ha trobat (o si no existeix) no es pot exportar ni copiar:
		// amb index "" s'exportarien totes
		senseAuditoria: function() {
			return this.modeUnaAuditoria && !this.hiHaSeleccio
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
		
		nomFitxerZip: function() {
			return this.nomFitxer.replace(/\.json$/, ".zip")
		},

		nomFitxerFinal: function() {
			return this.incloureFotos ? this.nomFitxerZip : this.nomFitxer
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
			
			let arrDespl = this.arrAuditories.map( (element, index) => ({
				etiqueta: this.etiquetaAuditoria(element),
				valor: index
			}))

			arrDespl.unshift({etiqueta: "todas las auditorias", valor: ""})
			return arrDespl
		}


  }
};
</script>
