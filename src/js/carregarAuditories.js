// Carrega les auditories al store, un sol cop per sessio (state.carregarAuditories).
// Primer les demana al servidor del portatil; si el servidor es buit o no respon, fa servir localStorage.
// Les auditories sense uidAuditoria i els racks sense uidRack en reben un i es desen de seguida, perque tots els dispositius el comparteixin.
// - vm: el component Vue que la crida (per accedir a $store, $q i $axios)
// Retorna una promesa que es resol amb true si ha carregat i false si ja estaven carregades.
import { desarAuditories } from "./desarAuditories"
import { comptarSenseUid } from "../store/modul-auditoria/uid"

export function carregarAuditories (vm) {
	if (!vm.$store.state.mAuditoria.carregarAuditories) return Promise.resolve(false)

	// Carrega les auditories al store. Retorna quants identificadors faltaven (uidAuditoria i uidRack)
	const carregar = (dades) => {
		const senseUid = comptarSenseUid(dades)
		vm.$store.dispatch("mAuditoria/actCarregarAuditories", dades)
		return senseUid
	}

	// Carrega del localStorage (copia local), si n'hi ha
	const carregarDeLocal = () => {
		if (vm.$q.localStorage.has("keyArrAuditories")) {
			return carregar(vm.$q.localStorage.getItem("keyArrAuditories"))
		}
		return 0
	}

	// Primer s'intenta el servidor del portatil (dades compartides entre mobil i portatil)
	return vm.$axios.get("/api/auditories")
		.then((resposta) => {
			const dades = resposta.data
			// Si respon un altre servidor (p. ex. `serve` retorna HTML), no son dades
			if (!Array.isArray(dades)) throw new Error("Resposta inesperada del servidor")
			// Si el servidor es buit (primera vegada), es fan servir les dades locals
			const senseUid = (dades.length > 0) ? carregar(dades) : carregarDeLocal()
			// Es desen de seguida els identificadors nous (o les dades locals, si el servidor era buit)
			if (senseUid > 0) {
				console.log("Assignats " + senseUid + " identificadors nous (uidAuditoria / uidRack): es desen al servidor")
				return desarAuditories(vm, { silenci: true })
			}
		})
		.catch((e) => {
			console.log("Servidor no disponible, es carrega del localStorage:", e)
			carregarDeLocal()
			vm.$q.notify({
				color: "orange-9",
				textColor: "white",
				message: "Servidor no disponible: es mostren les dades locals d'aquest dispositiu.",
				position: "top",
				multiLine: true,
				timeout: 4000
			})
		})
		.then(() => true)
}
