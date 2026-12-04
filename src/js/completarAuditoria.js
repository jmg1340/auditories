// Completa una auditoria amb les propietats de la plantilla actual que no te
// (p. ex. una auditoria exportada abans d'afegir camps nous a la plantilla).
// Les propietats noves prenen el valor per defecte de la plantilla. No es toca cap valor existent.

function esObjectePla (valor) {
	return valor !== null && typeof valor === 'object' && !Array.isArray(valor)
}

function clonar (valor) {
	return JSON.parse(JSON.stringify(valor))
}

// Afegeix a `obj` les propietats de `plantilla` que hi falten (recursivament). Retorna quantes n'ha afegit.
export function completarAmbPlantilla (plantilla, obj) {
	let afegides = 0
	Object.keys(plantilla).forEach((prop) => {
		const valorPlantilla = plantilla[prop]
		const falta = !Object.prototype.hasOwnProperty.call(obj, prop)
		// Un objecte de la plantilla que a l'auditoria es null tambe es completa (si no, no s'hi podria escriure)
		const objecteBuit = obj[prop] === null && esObjectePla(valorPlantilla)

		if (falta || objecteBuit) {
			obj[prop] = (valorPlantilla === undefined) ? null : clonar(valorPlantilla)
			afegides++
		} else if (esObjectePla(valorPlantilla) && esObjectePla(obj[prop])) {
			afegides += completarAmbPlantilla(valorPlantilla, obj[prop])
		}
	})
	return afegides
}

// Completa una auditoria i cadascun dels seus racks. Retorna quantes propietats ha afegit.
export function completarAuditoria (auditoria, plantillaAuditoria, plantillaRack) {
	let afegides = completarAmbPlantilla(plantillaAuditoria, auditoria)
	const sala = auditoria.instalacionsComunicacions && auditoria.instalacionsComunicacions.sala
	if (sala && Array.isArray(sala.racks)) {
		sala.racks.forEach((rack) => {
			if (esObjectePla(rack)) afegides += completarAmbPlantilla(plantillaRack, rack)
		})
	}
	return afegides
}
