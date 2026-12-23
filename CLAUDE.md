# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

App web (Quasar 1 / Vue 2 / Vuex, webpack 4) per fer auditories internes DTIC als centres amb una check list, generar-ne el PDF i proposar frases per a l'informe. El [README.md](README.md) i [servidor/README.md](servidor/README.md) són la documentació de referència (ús, API, fotos); manteniu-los al dia quan canviï el comportament.

## Ordres

Shell per defecte: PowerShell. Els scripts de `package.json` fan servir `NODE_OPTIONS=... quasar ...`, que **no funciona a PowerShell/cmd**:

| Acció | PowerShell | Git Bash |
| --- | --- | --- |
| Desenvolupament (port 8080, proxy `/api` → 3003) | `$env:NODE_OPTIONS="--openssl-legacy-provider"; npx quasar dev` | `npm run dev` |
| Build (sortida `dist/spa`) | `$env:NODE_OPTIONS="--openssl-legacy-provider"; npx quasar build` | `npm run build` |
| Servidor sense PM2 (port 3003) | `node servidor/server.js` | `npm run servidor` |

- Amb Node ≤16 cal ometre `NODE_OPTIONS` (l'opció no existeix).
- No hi ha tests ni linter.
- En producció el servidor l'arrenca **PM2** (entrada `Auditories_IA`, port 3003) i llegeix `dist/spa` a cada petició: després d'un canvi n'hi ha prou amb el build, no cal reiniciar PM2. `npm run servidor` falla si PM2 ja ocupa el 3003.
- Si el build falla amb `EPERM` sobre `dist/`, cal `pm2 stop Auditories_IA` abans (demaneu-ho a l'usuari).
- `.claude/settings.json` denega llegir `node_modules/`, `.quasar/` i `dist/`.

## Arquitectura

**Dues parts:**
- Frontend SPA a `src/` (compilat a `dist/spa`).
- [servidor/server.js](servidor/server.js): Node pur (`http`, `fs`, `path`, `os`, sense dependències, compatible amb Node 16). Serveix `dist/spa` i l'API: `GET/PUT /api/auditories` (desa `dades/auditories.json` via fitxer temporal + rename, amb còpia `.bak`) `/api/fotos` + `/fotos/...` i `GET /api/xarxa` (IP actuals del portàtil, per al QR «Abrir en el móvil» de [src/components/qrMobil.vue](src/components/qrMobil.vue)). Un canvi a `server.js` no té efecte fins que es reinicia el procés de PM2. `dades/` és al `.gitignore` (dades reals, no tocar).

**Estat (Vuex, mòdul `mAuditoria` a `src/store/modul-auditoria/`):**
- `state.auditories` és un array; `state.indexArrAuditories` és l'auditoria activa. Cada auditoria nova és una còpia profunda de `_plantillaAuditoria.js`; cada rack, de `_plantillaRack.js`.
- Identificadors estables: `uidAuditoria` i `uidRack` (`uid.js`, `assegurarUids`). **No** feu servir `idAuditoria` ni l'índex/número del rack per associar res: canvien en eliminar-ne. L'uid de l'auditoria activa es desa a `sessionStorage` (a `AuditoriaLayout.vue`) per recuperar-la en recarregar.
- Persistència: el botó **Guardar** ([src/js/desarAuditories.js](src/js/desarAuditories.js)) fa `PUT` al servidor i desa a `localStorage` (`keyArrAuditories`). La càrrega ([src/js/carregarAuditories.js](src/js/carregarAuditories.js)) prova el servidor i, si falla o és buit, `localStorage`. Guanya l'últim que desa.

**Camps de formulari:** els components `src/components/input*.vue` reben `arrCamps`, la ruta de la propietat com a **string** d'array (p. ex. `"['dadesCentre', 'nomCentre']"`), i fan `commit('mAuditoria/updateCamp', { arrProps, valor, objRack })`. Amb `objRack` escriuen al rack en lloc de l'arrel de l'auditoria. Doble clic a l'etiqueta → `null`. Vigileu que l'etiqueta i l'`arrCamps` corresponguin (ha passat que estaven creuats).

**Afegir o canviar un camp de la check list** — cal tocar diversos llocs:
1. `_plantillaAuditoria.js` (o `_plantillaRack.js`).
2. El component `input*` a la pàgina de `src/pages/auditoria/`.
3. Si surt al PDF: `src/statics/checkList/paginesJS/paginaXX.js`.
4. Frases de l'informe: `src/statics/js/_informeFrases.js`; ajuda (icona "i"): `src/statics/js/_biblia.js`.

Les auditories antigues es completen amb els camps nous en importar-les ([src/js/completarAuditoria.js](src/js/completarAuditoria.js)), sense tocar els valors existents.

**PDF de la check list** ([src/pages/checkList.vue](src/pages/checkList.vue)): `canvas2pdf` + `pdfkit` + `blob-stream`. Per a cada pàgina posa de fons `statics/checkList/paginesJPG/paginaXX.jpg` i crida la funció **global** `pintaPaginaXX(ctx, auditoria)`, que dibuixa en coordenades fixes. Aquests scripts (i pdfmake) es carreguen com a `<script>` des de [src/index.template.html](src/index.template.html), no via import. `src/pages/pdfMake*/` és el generador antic (desactivat al menú).

**Fotos:** no van a l'objecte auditoria. Es desen al servidor a `dades/fotos/<uidAuditoria>/<clau>/<nom>.jpg`; la carpeta és l'associació.
- `clau`: preguntes = `arrCamps` unit amb `__`; apartats = `apartat__<nom>`; racks = `rack_<uidRack>__apartat__rack`. Una clau, un cop en ús, no s'ha de canviar mai.
- Marcar-ne de noves: atribut `fotos` a `cmp_inputSiNoObsrv`, o `fotos="apartat__<nom>"` a `cmp_Titol1`/`cmp_Titol2`.
- Enviament en segon pla amb cua a IndexedDB i reintents: [src/boot/cuaFotos.js](src/boot/cuaFotos.js) (`$cuaFotos`), reducció a [src/js/reduirImatge.js](src/js/reduirImatge.js), UI a `components/fotos.vue` i `components/cuaFotos.vue`.
- Exportar/Importar en `.zip` (JSZip) porta el JSON i les fotos; en importar com a còpia s'assigna un `uidAuditoria` nou.

## Estils

- Els estils comuns són a [src/css/app.styl](src/css/app.styl), amb classes `aud-*`: `aud-targeta` (targeta exterior de cada pàgina, la mateixa amplada a totes), `aud-fila` / `aud-fila__etiqueta` (files dels `input*`), `aud-titol1` / `aud-titol2` / `aud-titol-rack` i `aud-pagina` (el `q-page-container` d'`AuditoriaLayout`). Color principal: `$primary` a `quasar.variables.styl`.
- `cmp_Titol1` i `cmp_Titol2` tenen un slot que es pinta a la dreta de la capçalera: els botons «Frases» i similars hi van dins, no en una fila a part.
- Les files dels `input*` fan servir `col-12 col-sm-4 col-md-3` per a l'etiqueta: en mòbil l'etiqueta va a sobre dels controls.
- `<style scope>` (sense la «d») **no** és scoped: l'estil és global. Quasar treu vores i radis als fills directes de `q-card` (`.q-card > div`); per recuperar-los cal més especificitat (vegeu `app.styl`).

## Convencions

- Interfície en **castellà**; codi, comentaris, commits i documentació en **català**.
- `src/store/modul-auditoria/old/` (plantilles v.13 i `__auditoriaPlantillaJMG.js`) i `pages/pdfMake*` es conserven com a referència.
