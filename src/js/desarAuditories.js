// Desa totes les auditories al servidor del portatil (PUT /api/auditories) i a localStorage.
// - vm: el component Vue que la crida (per accedir a $store, $q i $axios)
// - opcions.silenci: no mostra l'avis verd si tot va be (l'avis taronja d'error es mostra sempre)
// Retorna una promesa que es resol amb true si s'ha desat al servidor i false si nomes en local.
export function desarAuditories (vm, opcions) {
	const silenci = opcions && opcions.silenci
	const value = vm.$store.state.mAuditoria.auditories
	vm.$q.localStorage.set("keyArrAuditories", value)

	return vm.$axios.put("/api/auditories", value)
		.then((resposta) => {
			// Si respon un altre servidor (p. ex. `serve`), no hi ha { ok: true }: no s'ha desat
			if (!resposta.data || resposta.data.ok !== true) throw new Error("Resposta inesperada del servidor")
			if (!silenci) {
				vm.$q.notify({
					color: "green-8",
					textColor: "white",
					message: "Guardat al servidor (" + resposta.data.total + " auditories) i a localStorage",
					position: "top-right",
					multiLine: true,
					timeout: 1500
				})
			}
			return true
		})
		.catch((e) => {
			console.log("Error desant al servidor:", e)
			vm.$q.notify({
				color: "orange-9",
				textColor: "white",
				message: "Només guardat en local (localStorage). El servidor no està disponible.",
				position: "top-right",
				multiLine: true,
				timeout: 4000
			})
			return false
		})
}
