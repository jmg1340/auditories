// Al mobil, que el teclat no tapi el camp que s'esta editant.
// Problema: si el camp es al final del formulari, la pagina no te espai per desplaçar-se mes amunt i el
// teclat el tapa (i en pantalla completa, Android no sempre ajusta la pagina sol).
// Solucio: mentre hi ha un camp de text actiu,
//   1. s'afegeix espai al final de la pagina (classe "teclat-obert" al body, vegeu app.styl), i
//   2. quan apareix el teclat (canvia la mida de la zona visible), es desplaça la pagina fins que el camp
//      queda a la part visible, per sobre del teclat.
import { Platform } from "quasar"

const NO_TEXT = /^(checkbox|radio|file|button|submit|reset|range|color|hidden)$/i

function esCampDeText (el) {
	if (!el) return false
	if (el.tagName === "TEXTAREA") return true
	if (el.tagName === "INPUT") return !NO_TEXT.test(el.type || "")
	return el.isContentEditable === true
}

// Desplaça la finestra perque el camp actiu quedi dins de la zona visible (la que no tapa el teclat)
function assegurarVisible () {
	const el = document.activeElement
	if (!esCampDeText(el)) return
	const vv = window.visualViewport
	const dalt = vv ? vv.offsetTop : 0
	const altura = vv ? vv.height : window.innerHeight
	const r = el.getBoundingClientRect()
	const margeDalt = 70 // capçalera de l'app
	const margeBaix = 16
	const visibleDalt = dalt + margeDalt
	const visibleBaix = dalt + altura - margeBaix
	if (r.top >= visibleDalt && r.bottom <= visibleBaix) return
	// Es deixa el camp al terç superior de la zona visible
	const desti = visibleDalt + Math.max(0, (visibleBaix - visibleDalt - r.height) / 3)
	window.scrollBy({ top: r.top - desti, behavior: "smooth" })
}

export function instalarAjustTeclat () {
	if (Platform.is.mobile !== true) return

	let temporitzadorSortida = null
	let temporitzadorAjust = null
	const ajustarAviat = (ms) => {
		clearTimeout(temporitzadorAjust)
		temporitzadorAjust = setTimeout(assegurarVisible, ms)
	}

	document.addEventListener("focusin", (e) => {
		if (!esCampDeText(e.target)) return
		clearTimeout(temporitzadorSortida)
		document.body.classList.add("teclat-obert")
		// El teclat triga una mica a sortir: es comprova ara i quan ja hi es
		ajustarAviat(350)
	})

	document.addEventListener("focusout", (e) => {
		if (!esCampDeText(e.target)) return
		// Petit retard: si es passa d'un camp a un altre, l'espai no ha de desapareixer i tornar a apareixer
		clearTimeout(temporitzadorSortida)
		temporitzadorSortida = setTimeout(() => {
			if (!esCampDeText(document.activeElement)) document.body.classList.remove("teclat-obert")
		}, 300)
	})

	// Quan el teclat apareix (o canvia de mida), la zona visible es fa mes petita
	const enCanviMida = () => ajustarAviat(80)
	if (window.visualViewport) window.visualViewport.addEventListener("resize", enCanviMida)
	window.addEventListener("resize", enCanviMida)
}
