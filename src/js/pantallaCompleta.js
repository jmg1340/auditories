// Pantalla completa al mobil.
// Els navegadors nomes deixen entrar a pantalla completa en resposta a un gest de l'usuari:
// per aixo es demana al primer toc (i als seguents, si se n'ha sortit), no en carregar la pagina.
// Si l'usuari en surt amb el boto de la capçalera, no s'hi torna a entrar sola fins que la torni a activar
// (es recorda a sessionStorage, per pestanya).
// No funciona a l'iPhone (Safari no permet pantalla completa fora dels videos): alla cal fer servir
// "Añadir a pantalla de inicio" (vegeu els meta de src/index.template.html).
import { AppFullscreen, Platform } from "quasar"

const CLAU_DESACTIVADA = "pantallaCompletaDesactivada"

export function pantallaCompletaDisponible () {
	return Platform.is.mobile === true && AppFullscreen.isCapable === true
}

export function desactivadaPerUsuari () {
	return window.sessionStorage.getItem(CLAU_DESACTIVADA) === "1"
}

export function activarPantallaCompleta () {
	window.sessionStorage.removeItem(CLAU_DESACTIVADA)
	return AppFullscreen.request().catch(() => {})
}

export function desactivarPantallaCompleta () {
	window.sessionStorage.setItem(CLAU_DESACTIVADA, "1")
	return AppFullscreen.exit().catch(() => {})
}

// S'instal·la un sol cop (App.vue): al primer toc es demana la pantalla completa
export function instalarPantallaCompletaAutomatica () {
	if (!pantallaCompletaDisponible()) return
	const enToc = () => {
		if (AppFullscreen.isActive || desactivadaPerUsuari()) return
		AppFullscreen.request().catch(() => {})
	}
	// "click" i "touchend" compten com a gest de l'usuari; "capture" perque passi abans que cap component l'aturi
	document.addEventListener("click", enToc, true)
	document.addEventListener("touchend", enToc, true)
}
