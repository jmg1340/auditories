<template>
  <div id="q-app">
    <router-view />
  </div>
</template>

<script>
import { instalarPantallaCompletaAutomatica } from './js/pantallaCompleta'
import { instalarAjustTeclat } from './js/teclatMobil'

export default {
  name: 'App',

  mounted () {
    // Al mobil, pantalla completa al primer toc (src/js/pantallaCompleta.js)
    instalarPantallaCompletaAutomatica()
    // Al mobil, que el teclat no tapi el camp que s'edita (src/js/teclatMobil.js)
    instalarAjustTeclat()
  }
}
</script>

<style>
</style>
