import Vue from 'vue'

// Identificador estable i unic de cada auditoria (les fotos del servidor hi van associades).
// No es pot fer servir idAuditoria perque es la posicio a la llista i canvia en eliminar-ne una.
export function nouUidAuditoria () {
	return Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
}

// Racks d'una auditoria (llista buida si no en te)
function racksDe ( auditoria ) {
	const sala = auditoria && auditoria.instalacionsComunicacions && auditoria.instalacionsComunicacions.sala
	return (sala && Array.isArray(sala.racks)) ? sala.racks : []
}

// Quants identificadors falten (auditories sense uidAuditoria i racks sense uidRack)
export function comptarSenseUid ( arrAuditories ) {
	let falten = 0
	arrAuditories.forEach( (auditoria) => {
		if ( auditoria && !auditoria.uidAuditoria ) falten++
		racksDe(auditoria).forEach( (rack) => { if ( rack && !rack.uidRack ) falten++ } )
	})
	return falten
}

// Assigna uidAuditoria a les auditories i uidRack als racks que no en tenen.
// El uidRack fa que les fotos d'un rack no canviin de rack si se n'elimina un altre (el numero de rack si que canvia).
// Retorna quants n'ha assignat.
export function assegurarUids ( arrAuditories ) {
	let assignats = 0
	arrAuditories.forEach( (auditoria) => {
		if ( !auditoria.uidAuditoria ) {
			Vue.set(auditoria, 'uidAuditoria', nouUidAuditoria())
			assignats++
		}
		racksDe(auditoria).forEach( (rack) => {
			if ( rack && !rack.uidRack ) {
				Vue.set(rack, 'uidRack', nouUidAuditoria())
				assignats++
			}
		})
	})
	return assignats
}
