import Vue from 'vue'

// Identificador estable i unic de cada auditoria (les fotos del servidor hi van associades).
// No es pot fer servir idAuditoria perque es la posicio a la llista i canvia en eliminar-ne una.
export function nouUidAuditoria () {
	return Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
}

// Assigna uidAuditoria a les auditories que no en tenen. Retorna quantes n'ha assignat.
export function assegurarUids ( arrAuditories ) {
	let assignats = 0
	arrAuditories.forEach( (auditoria) => {
		if ( !auditoria.uidAuditoria ) {
			Vue.set(auditoria, 'uidAuditoria', nouUidAuditoria())
			assignats++
		}
	})
	return assignats
}
