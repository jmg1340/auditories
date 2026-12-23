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
          Auditorías CCAA Asepeyo
        </q-toolbar-title>

        <!-- Fotos pendents d'enviar (nomes es veu si n'hi ha) -->
        <cmp_cuaFotos />

        <!-- <div>Quasar v{{ $q.version }}</div> -->
        <q-btn
          flat
          dense
          round
          @click="guardarAuditories"
          aria-label="Guardar"
        >
          <q-icon name="save" />
        </q-btn>


      </q-toolbar>
    </q-header>



    <q-drawer
      v-model="leftDrawerOpen"
      show-if-above
      bordered
      content-class="bg-white aud-drawer"

    >
      <q-list>
        <q-item-label header>Opciones</q-item-label>


        <q-item to="/">
          <q-item-section avatar>
            <q-icon name="list" />
          </q-item-section>
          <q-item-section>
            <q-item-label>Listado auditorías</q-item-label>
            <q-item-label caption>Ver listado auditorías</q-item-label>
          </q-item-section>
        </q-item>


        <q-item to="/importar">
          <q-item-section avatar>
            <q-icon name="import_export" />
          </q-item-section>
          <q-item-section>
            <q-item-label>Importar</q-item-label>
            <q-item-label caption>Importa auditorías de fichero JSON</q-item-label>
          </q-item-section>
        </q-item>

        <q-item to="/exportar">
          <q-item-section avatar>
            <q-icon name="import_export" />
          </q-item-section>
          <q-item-section>
            <q-item-label>Exportar</q-item-label>
            <q-item-label caption>Exporta auditorías a fichero JSON</q-item-label>
          </q-item-section>
        </q-item>

        <q-item to="/apunts">
          <q-item-section avatar>
            <q-icon name="description" />
          </q-item-section>
          <q-item-section>
            <q-item-label>Apunts</q-item-label>
            <q-item-label caption>Apunts en general</q-item-label>
          </q-item-section>
        </q-item>

<!--
        <q-item to="/carregarAuditoria">
          <q-item-section avatar>
            <q-icon name="school" />
          </q-item-section>
          <q-item-section>
            <q-item-label>substituir auditoria</q-item-label>
            <q-item-label caption>substitueix objecte auditoria</q-item-label>
          </q-item-section>
        </q-item>

 -->
<!--
        <q-item to="/proves">
          <q-item-section avatar>
            <q-icon name="school" />
          </q-item-section>
          <q-item-section>
            <q-item-label>Proves</q-item-label>
            <q-item-label caption>proves varies</q-item-label>
          </q-item-section>
        </q-item>

 -->

      </q-list>
    </q-drawer>




    <q-page-container>
      <router-view />
    </q-page-container>
  </q-layout>
</template>

<script>
import { openURL } from 'quasar'
import { desarAuditories } from "../js/desarAuditories"
import cmp_cuaFotos from "../components/cuaFotos"

export default {
  name: 'MyLayout',
  components: { cmp_cuaFotos },
  data () {
    return {
      leftDrawerOpen: false
    }
  },
  methods: {
    openURL,

    guardarAuditories: function(){
      // Desa al servidor del portatil i a localStorage (src/js/desarAuditories.js)
      desarAuditories(this)
    }

  },
  computed: {
  }
}
</script>

<style>
</style>
