<template>
  <q-layout view="lHh Lpr lff">
    <q-header class="aud-header">
      <q-toolbar>

        <q-btn
          flat
          dense
          round
          @click="leftDrawerOpen = !leftDrawerOpen"
          aria-label="Menu"
        >
          <q-icon name="menu" />
        </q-btn>

        <q-toolbar-title>
          {{ titolApp }}
        </q-toolbar-title>

        <!-- Fotos pendents d'enviar (nomes es veu si n'hi ha) -->
        <cmp_cuaFotos />

        <!-- Pantalla completa (nomes al mobil) -->
        <cmp_botoPantallaCompleta />

        <q-btn
          flat
          dense
          round
          @click="guardarAuditories"
          aria-label="Guardar"
        >
          <q-icon name="save" />
        </q-btn>


        <!-- <div>Quasar v{{ $q.version }}</div> -->
      </q-toolbar>

      <q-tabs
        dense
        no-caps
        align="left"
        class="aud-tabs"
        indicator-color="white"
        mobile-arrows
      >
        <q-route-tab to="/auditoria/informacio" label="Info" />
        <q-route-tab to="/auditoria/instalacions1" label="Instal. 1" />
        <q-route-tab to="/auditoria/instalacions2" label="Instal. 2" />
        <q-route-tab to="/auditoria/cu" label="CU" />
        <q-route-tab to="/auditoria/seguretat" label="Seguridad" />
        <q-route-tab to="/auditoria/formacio" label="Formación" />
        <q-route-tab to="/auditoria/valoracions" label="Valoraciones" />
        <q-route-tab to="/auditoria/accionsMillora" label="Acciones Mejora" />
      </q-tabs>



    </q-header>

    <q-drawer
      v-model="leftDrawerOpen"
      show-if-above
      bordered
      content-class="bg-white aud-drawer"

    >
      <q-list>
        <q-item-label header>Opciones auditoría</q-item-label>

<!--
        <q-item>
          <q-item-section avatar>
            <q-btn icon="save" @click="guardarAuditoria"/>
          </q-item-section>
          <q-item-section>
            <q-item-label>Guardar</q-item-label>
            <q-item-label caption>Guardar la auditoria seleccionada</q-item-label>
          </q-item-section>
        </q-item>
 -->

        <q-item to="/">
          <q-item-section avatar>
            <q-icon name="list" />
          </q-item-section>
          <q-item-section>
            <q-item-label>Listado auditorías</q-item-label>
            <q-item-label caption>Volver al listado de auditorías</q-item-label>
          </q-item-section>
        </q-item>


        <!-- <q-item to="/auditoria/pdf"> -->
        <!-- <q-item clickable @click="generarPDF">
          <q-item-section avatar>
            <q-icon name="picture_as_pdf" />
          </q-item-section>
          <q-item-section>
            <q-item-label>CheckList PDF</q-item-label>
            <q-item-label caption>Generar PDF del checklist</q-item-label>
          </q-item-section>
        </q-item> -->
        <q-item to="/auditoria/checkList">
          <q-item-section avatar>
            <q-icon name="picture_as_pdf" />
          </q-item-section>
          <q-item-section>
            <q-item-label>CheckList PDF</q-item-label>
            <q-item-label caption>Generar PDF (v.15) del checklist</q-item-label>
          </q-item-section>
        </q-item>


        <!-- Exporta nomes l'auditoria activa (la pantalla Exportar la preselecciona per uid) -->
        <q-item v-if="uidAuditoriaActiva" :to="{ path: '/exportar', query: { auditoria: uidAuditoriaActiva } }">
          <q-item-section avatar>
            <q-icon name="file_download" />
          </q-item-section>
          <q-item-section>
            <q-item-label>Exportar esta auditoría</q-item-label>
            <q-item-label caption>{{ nomAuditoriaActiva }}</q-item-label>
          </q-item-section>
        </q-item>

        <q-item to="/auditoria/frases">
          <q-item-section avatar>
            <q-icon name="description" />
          </q-item-section>
          <q-item-section>
            <q-item-label>Frases Informe</q-item-label>
            <q-item-label caption>Propuesta de frases para el informe</q-item-label>
          </q-item-section>
        </q-item>

        <!-- Codi QR amb l'adreca de l'app a la xarxa (per obrir-la al mobil) -->
        <q-item clickable @click="qrMobil = true">
          <q-item-section avatar>
            <q-icon name="smartphone" />
          </q-item-section>
          <q-item-section>
            <q-item-label>Abrir en el móvil</q-item-label>
            <q-item-label caption>Código QR con la dirección de la app</q-item-label>
          </q-item-section>
        </q-item>



      </q-list>
    </q-drawer>

    <cmp_qrMobil v-model="qrMobil" />

    <q-page-container class="aud-pagina">
      <!-- Nomes es pinta el formulari quan hi ha una auditoria activa (despres de recarregar, cal recuperar-la) -->
      <router-view v-if="objAuditoria" />
      <div v-else class="q-pa-xl text-center text-grey-7">Cargando la auditoría...</div>
    </q-page-container>
  </q-layout>
</template>




<script>
import { openURL } from 'quasar'
import docDef from "../pages/pdfMake2/documentDefinition.js";
import { desarAuditories } from "../js/desarAuditories"
import { carregarAuditories } from "../js/carregarAuditories"

// Clau de sessionStorage amb l'uid de l'auditoria activa: permet recuperar-la en recarregar la pagina
// (sessionStorage es per pestanya: dues pestanyes poden tenir auditories diferents obertes)
const CLAU_AUDITORIA_ACTIVA = "uidAuditoriaActiva"
import cmp_cuaFotos from "../components/cuaFotos"
import cmp_qrMobil from "../components/qrMobil"
import cmp_botoPantallaCompleta from "../components/botoPantallaCompleta"

export default {
  name: 'MyLayout',
  components: { cmp_cuaFotos, cmp_qrMobil, cmp_botoPantallaCompleta },
  data () {
    return {
      leftDrawerOpen: false,
      qrMobil: false
    }
  },
  created () {
    // En recarregar la pagina el store es buit: es tornen a carregar les auditories
    // i es torna a seleccionar la que estava activa
    if (this.objAuditoria) return
    carregarAuditories(this).then(() => {
      const uid = window.sessionStorage.getItem(CLAU_AUDITORIA_ACTIVA)
      const index = this.$store.state.mAuditoria.auditories.findIndex((a) => uid && a.uidAuditoria === uid)
      if (index >= 0) {
        this.$store.commit("mAuditoria/mutEditarAuditoria", index)
      } else {
        // No se sap quina auditoria era: es torna al llistat
        this.$router.replace({ path: "/" })
      }
    })
  },
  watch: {
    // Es recorda l'auditoria activa per poder-la recuperar si es recarrega la pagina
    uidAuditoriaActiva: {
      immediate: true,
      handler (uid) {
        if (uid) window.sessionStorage.setItem(CLAU_AUDITORIA_ACTIVA, uid)
      }
    }
  },
  methods: {
    openURL,

    guardarAuditories: function(){
      // Desa al servidor del portatil i a localStorage (src/js/desarAuditories.js)
      desarAuditories(this)
    },

    generarPDF: function () {
      console.log("directori actual: " + process.cwd())


			pdfMake.createPdf(docDef(this.objAuditoria)).open()
      try {
        

      } catch (e) {
        //debugger
        this.$q.dialog({
          dark: true,
          title: 'Error',
          message: "Hi ha algun error en la definció del document (PDFmake)\n\n" +
                    e.toString() + "\n" +
                    "DIRECTORI ACTUAL: " + process.cwd()
        }).onOk(() => {
          // console.log('OK')
        }).onCancel(() => {
          // console.log('Cancel')
        }).onDismiss(() => {
          // console.log('I am triggered on both OK and Cancel')
        })

      } finally {

      }
    }


  },
  computed: {

    titolApp: function() {
      if (!this.objAuditoria) return "Auditoria"
      return "Auditoria " + (this.objAuditoria.dadesCentre.nomCentre || "").toUpperCase()
    },
    objAuditoria: function (){
      const mA = this.$store.state.mAuditoria
      if (mA.indexArrAuditories === null) return undefined
      return mA.auditories[mA.indexArrAuditories]
    },
    uidAuditoriaActiva: function () {
      return this.objAuditoria ? this.objAuditoria.uidAuditoria : null
    },
    // "Centre — data" de l'auditoria activa (subtitol de l'opcio Exportar)
    nomAuditoriaActiva: function () {
      if (!this.objAuditoria) return ""
      const dades = this.objAuditoria.dadesCentre || {}
      return [dades.nomCentre || "(sin nombre)", dades.data].filter((p) => p).join("  —  ")
    },

  }
}
</script>

<style>
</style>
