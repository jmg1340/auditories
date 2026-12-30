# App auditories

Aplicació web (Quasar 1 / Vue 2) per fer **auditories internes DTIC als centres** amb una check list. Un servidor petit al portàtil ([`servidor/server.js`](servidor/server.js)) serveix l'app i en desa les dades, perquè el portàtil i el mòbil comparteixin les mateixes auditories (vegeu [Dades compartides](#dades-compartides-portàtil-i-mòbil)). A més, cada navegador en guarda una còpia a `localStorage`, i les dades es poden exportar o importar en JSON. A partir de les respostes, genera el PDF de la check list (plantilla v.15) i proposa frases per a l'informe.

## Requisits i posada en marxa

- Node.js i npm (`engines`: node >= 8.9). El projecte fa servir `@quasar/app` 1.x (webpack 4).
- Quasar CLI (ja és a les dependències; també es pot fer servir amb `npx quasar`).

```bash
npm install
```

| Acció | Ordre |
| --- | --- |
| Desenvolupament (hot reload, obre el navegador) | `npm run dev` |
| Build de producció (sortida a `dist/spa`) | `npm run build` |
| Servidor de l'app i de les dades, per provar-lo sense PM2 (port 3003) | `npm run servidor` |

Els scripts de `package.json` posen `NODE_OPTIONS=--openssl-legacy-provider` perquè webpack 4 funcioni amb Node 17 o posterior. Tingueu en compte que:

- La sintaxi `VAR=valor ordre` només funciona en shells POSIX (Git Bash, Linux, macOS). En PowerShell o cmd, cal executar `quasar dev` / `quasar build` directament (o `npx quasar dev`) i, si cal, definir abans la variable (`$env:NODE_OPTIONS="--openssl-legacy-provider"`).
- Amb Node 16 o anterior aquesta opció no existeix: n'hi ha prou amb `npx quasar dev` / `npx quasar build`, sense la variable.

## Dades compartides (portàtil i mòbil)

L'app té dues parts:

- **Frontend:** la carpeta `dist/spa`, amb l'HTML, el JS i el CSS. La genera `npx quasar build`.
- **Servidor:** [`servidor/server.js`](servidor/server.js). Envia aquests fitxers al navegador i desa o retorna les dades a `dades/auditories.json`. **L'arrenca PM2** (entrada `Auditories_IA`, port 3003), no l'has d'arrencar tu.

### Què executo i quan

| Quan | Què |
| --- | --- |
| Només un cop | A `C:\Users\1340\projectes\PM2\processos.config.js`, fer que l'entrada `Auditories_IA` arrenqui `servidor/server.js` en lloc de `serve`, i reiniciar-la (`pm2 delete` / `pm2 start` / `pm2 save`). Detalls a [servidor/README.md](servidor/README.md) |
| Cada cop que canviï el codi de l'app | `npx quasar build`. No cal tocar PM2: el servidor llegeix `dist/spa` a cada petició |
| Per fer-la servir | `http://localhost:3003` (portàtil) o `http://<IP-portàtil>:3003` (mòbil, a la mateixa wifi). Al mòbil, el més fàcil és escanejar el QR de l'opció **Abrir en el móvil** del menú |

Compte:

- `npm run build` **no** arrenca el servidor: compila, igual que `npx quasar build`.
- `npm run servidor` només serveix per provar el servidor sense PM2. Si PM2 ja és en marxa, falla perquè el port 3003 està ocupat.
- Feu servir l'app sempre pel port 3003, també al portàtil. El `localStorage` de `quasar dev` (port 8080) és un altre, tot i que el proxy de `quasar.conf.js` també envia `/api` al servidor.
- Abans de canviar de dispositiu, premeu **Guardar** al que esteu fent servir i recarregueu la pàgina a l'altre. Guanya l'últim que desa, i la versió anterior queda a `dades/auditories.bak.json`.

## Obrir l'app al mòbil (QR)

L'opció **Abrir en el móvil** del menú lateral (al llistat i dins de l'auditoria) mostra un codi QR amb l'adreça de l'app a la xarxa. En escanejar-lo amb la càmera del mòbil, s'obre l'app. El mòbil ha d'estar a la mateixa wifi que el portàtil.

- La IP es demana al servidor del portàtil (`GET /api/xarxa`) **cada cop que s'obre el diàleg**: si el portàtil ha canviat de xarxa, el QR ja porta la IP nova.
- Si el portàtil té més d'una xarxa (wifi, cable, VPN...), es poden triar. Primer surt la que més probablement és la wifi; les d'adaptadors virtuals (VPN, WSL, VirtualBox...) surten al final.
- Cal que el servidor de PM2 s'hagi reiniciat després d'aquest canvi (`pm2 restart Auditories_IA`). Si no, el diàleg ho avisa: el servidor antic no té `/api/xarxa`.
- El QR es genera al navegador amb la llibreria [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) (`npm install`).

### Pantalla completa al mòbil

- Al mòbil, l'app passa a **pantalla completa al primer toc** (els navegadors no deixen fer-ho sense un gest de l'usuari). A l'ordinador no canvia res.
- A la capçalera hi ha un botó per sortir-ne o tornar-hi. Si se'n surt amb aquest botó, l'app no hi torna sola fins que es torna a prémer (fins que es tanca la pestanya). Si se'n surt d'una altra manera (p. ex. amb el botó enrere d'Android), hi torna al toc següent.
- **iPhone:** Safari no permet la pantalla completa en pàgines web. Per tenir-la, cal fer *Compartir → Añadir a pantalla de inicio* i obrir l'app des d'aquesta icona.
- **Teclat:** quan s'edita un camp al mòbil, la pàgina es desplaça perquè el teclat no el tapi, també si és l'últim camp del formulari. Mentre el teclat és obert, s'afegeix espai al final de la pàgina ([src/js/teclatMobil.js](src/js/teclatMobil.js)).
- Codi: [src/js/pantallaCompleta.js](src/js/pantallaCompleta.js), el botó [src/components/botoPantallaCompleta.vue](src/components/botoPantallaCompleta.vue), i els `meta` i el `manifest.json` de [src/index.template.html](src/index.template.html).

## Fotos de preguntes i apartats

Algunes preguntes i apartats tenen una icona de càmera. En prémer-la, es pot **fer una foto** o **triar-ne de la galeria o d'una carpeta**. Les fotos:

- es desen al portàtil a `dades/fotos/<uidAuditoria>/<clau>/`, i la carpeta és l'associació amb la pregunta;
- s'envien **en segon pla**, amb reintents automàtics, i es poden cancel·lar;
- no necessiten el botó Guardar.

Preguntes i apartats marcats:

- **Instal. 1:**
  - apartats: Accesibilidad sala, WAN proveedor externo, cada Rack (icona a la capçalera «Rack nº N»; les fotos s'eliminen si s'elimina el rack) i SAI;
  - preguntes: «Climatización sala?» i «Elementos de baja inventario?».
- **Instal. 2:**
  - apartats: LAN Equipos, APs Wifi, Cobertura WIFI (mediciones), Telemedicina, Area de trabajo (Puestos de trabajo), Firma biométrica i Gestión de turnos;
  - pregunta: «Cartelería wifi?».
- **CU:** Medios audiovisuales i Teléfono de supervivencia.
- **Seguridad:**
  - apartats: Destrucción de documentos, Orientación pantallas, Cartelería LOPD i Videovigilancia;
  - preguntes: «Documento registro llaves?», «Documentación sobre las mesas?», «Documentación en impresoras?», «Evidencia?», «Letrero informativo?», «Existencia de soportes físicos?», «Custodia documentación sensible?», «Expedientes graves?», «Material baja inventario?», «GADA. Plan Continuidad Negocio?» i «GADA. Dependencias asociadas?».

Detalls (funcionament, API i com marcar-ne de noves): [servidor/README.md](servidor/README.md#fotos-de-preguntes-i-apartats).

## Ús de l'aplicació

### Llistat d'auditories (`/`)

Pantalla inicial. Carrega les auditories del servidor (`GET /api/auditories`). Si el servidor és buit o no respon, les carrega de `localStorage` (clau `keyArrAuditories`). Permet crear-ne una de nova, obrir-la per editar-la (clicant-ne la fila) o eliminar-la (icona de la paperera). El menú lateral dona accés a:

| Opció | Ruta | Què fa |
| --- | --- | --- |
| Importar | `/importar` | Seleccionar un fitxer `.json` exportat (de totes les auditories o d'una sola), completar-lo amb els camps nous de la plantilla i **afegir** les auditories a les existents o **substituir-les** totes (vegeu [Importar](#importar)). |
| Exportar | `/exportar` | Mostra, copia o desa en un fitxer el JSON de totes les auditories o d'una sola (vegeu [Exportar](#exportar)). |
| Apunts | `/apunts` | Notes generals per a l'auditor. |
| Abrir en el móvil | (diàleg) | Mostra un codi QR amb l'adreça de l'app a la xarxa (`http://<IP-portàtil>:3003`), per obrir-la al mòbil escanejant-lo. Vegeu [Obrir l'app al mòbil (QR)](#obrir-lapp-al-mòbil-qr). |
| Substituir auditoria | `/carregarAuditoria` | Reemplaça l'objecte d'una auditoria pel JSON enganxat. |
| Proves | `/proves` | Pàgina de proves (desenvolupament). |


#### Exportar

El desplegable «Seleccionar auditoría» mostra cada auditoria amb el **nom del centre i la data** (p. ex. «BARCELONA CENTRO — 2026/11/20»). El que s'exporta depèn del que s'hi triï:

| Selecció | JSON a la pantalla / «COPIAR» | Botó «EXPORTAR» |
| --- | --- | --- |
| *todas las auditorias* (o res) | Totes les auditories (llista JSON) | `auditorias.zip` (o `.json`) amb totes les auditories |
| Una auditoria | Només aquella auditoria (objecte JSON) | `auditoria_<centre>_<data>.zip` (o `.json`) amb només aquella auditoria (sense accents ni espais al nom) |

El text del botó indica en cada moment quin fitxer es desarà.

**Incluir fotos (.zip)** (marcat per defecte): el fitxer és un `.zip` que conté el mateix JSON i les fotos de les auditories exportades, tal com són al servidor:

```
auditoria_<centre>_<data>.json      (o auditorias.json)
fotos/<uidAuditoria>/<clau>/<nom>.jpg
```

- Les fotos es descarreguen del servidor del portàtil (cal que respongui); la pantalla en mostra el progrés.
- Les fotos que encara són a la cua (pendents d'enviar) **no** s'hi inclouen: un avís diu quantes en falten.
- Desmarcant l'opció, s'exporta només el `.json`, com abans.
- Es fa servir la llibreria [JSZip](https://stuk.github.io/jszip/) (`npm install`).

Per a còpies de seguretat completes, exporteu amb *todas las auditorias*. Els dos tipus de fitxer es poden tornar a carregar amb [Importar](#importar).

#### Importar

1. **Seleccionar el fitxer** exportat: el `.zip` (amb fotos) o el `.json`. Pot ser el de totes les auditories o el d'una sola. Si és un `.zip`, la pantalla diu quantes fotos conté. També es pot enganxar el contingut a l'apartat plegable «...o pega el contenido del fichero».
2. **Revisar** les auditories que conté (centre i data). Si a la plantilla actual hi ha **camps nous** que no són al fitxer, s'hi afegeixen automàticament amb el valor per defecte de la plantilla (també als racks), i la pantalla diu quants n'ha afegit. Els valors que ja hi havia no es toquen.
3. **Importar.** L'app pregunta què fer:
   - **Añadirlas a las auditorías existentes**: les auditories del fitxer s'afegeixen a les de l'app. Si alguna ja hi era (mateix `uidAuditoria`), s'afegeix com a **còpia** amb un identificador nou, perquè les seves fotos no es barregin amb les de l'original. Amb un `.zip`, la còpia té les seves fotos; amb un `.json`, queda sense fotos.
   - **Sustituir TODAS las auditorías de la app**: es demana una segona confirmació. Les auditories actuals es reemplacen per les del fitxer. Les seves fotos es queden al servidor, però sense cap auditoria associada.
4. Les fotos del `.zip` es posen a la **cua d'enviament** i arriben al servidor en segon pla, com les fetes amb la càmera (amb reintents; l'indicador de la barra superior en mostra les pendents). Conserven el nom: tornar a importar el mateix `.zip` no crea fotos duplicades.
5. Les dades es **desen automàticament** al servidor i a `localStorage`, sense prémer Guardar, i l'app torna a la llista d'auditories. Si cal desfer una substitució, la versió anterior és a `dades/auditories.bak.json` del portàtil.

> Abans d'importar, la pantalla carrega les auditories de l'app (del servidor) si encara no s'havien carregat. Així, en afegir-n'hi de noves, no es perden les que ja hi havia.

### Edició d'una auditoria (`/auditoria/...`)

Fa servir `AuditoriaLayout`, amb una pestanya per a cada apartat de la check list:

| Pestanya | Ruta | Contingut |
| --- | --- | --- |
| Info | `/auditoria/informacio` | Dades del centre i informació prèvia |
| Instal. 1 | `/auditoria/instalacions1` | Sala de comunicacions: accés, proveïdor WAN, SAI, racks |
| Instal. 2 | `/auditoria/instalacions2` | LAN/Wi-Fi, pendrives/telemedicina, llocs de treball |
| CU | `/auditoria/cu` | Comunicacions unificades |
| Seguridad | `/auditoria/seguretat` | Seguretat de la informació i del centre |
| Formación | `/auditoria/formacio` | Formació |
| Valoraciones | `/auditoria/valoracions` | Valoracions de l'usuari i del tècnic |
| Acciones Mejora | `/auditoria/accionsMillora` | Observacions i no conformitats |

El menú lateral també ofereix:

- **CheckList PDF** (`/auditoria/checkList`): genera el PDF de la check list v.15. El botó **Descargar** el desa com a `checklist_<centre>_<data>.pdf`. A l'ordinador, a més, se'n mostra la vista prèvia. Al mòbil només hi ha la descàrrega, perquè Chrome d'Android no mostra PDFs dins de la pàgina: un cop baixat, s'obre des de la notificació o des de la carpeta Descargas. Hi ha una opció antiga basada en pdfmake (`/auditoria/pdf`), que està desactivada al menú.
- **Abrir en el móvil**: el mateix codi QR que al menú del llistat.
- **Exportar esta auditoría** (`/auditoria/exportar`): obre [Exportar](#exportar), sense sortir de les pestanyes de l'auditoria, només per a l'auditoria que s'està editant: no hi ha desplegable per triar-ne una altra, i s'hi mostren el centre i la data. Si no es troba l'auditoria, els botons queden desactivats (mai s'exporten totes).
- **Frases Informe** (`/auditoria/frases`): proposa frases per a l'informe segons les respostes.
- **Guardar**: desa totes les auditories al servidor (`PUT /api/auditories`) i a `localStorage`. Si el servidor no respon, surt un avís taronja i només es desen en local.

## Estructura del projecte

```
src/
├── App.vue, index.template.html   # index.template.html carrega scripts globals (pdfmake, pdfkit, pàgines checklist)
├── boot/axios.js                  # registra $axios (crides a /api/auditories del servidor)
├── boot/cuaFotos.js               # $cuaFotos: cua d'enviament de fotos en segon pla (IndexedDB + reintents)
├── js/desarAuditories.js          # desa al servidor i a localStorage (botó Guardar)
├── js/carregarAuditories.js       # carrega les auditories del servidor (o de localStorage) un cop per sessió
├── js/completarAuditoria.js       # afegeix a una auditoria importada els camps nous de la plantilla
├── js/reduirImatge.js             # redueix les fotos abans d'enviar-les
├── components/fotos.vue           # botó de càmera, miniatures i visor de fotos d'una pregunta/apartat
├── components/cuaFotos.vue        # indicador «N fotos pendents» de la barra superior
├── router/routes.js               # rutes (vegeu les taules anteriors)
├── layouts/
│   ├── MyLayout.vue               # layout general (llistat, importar, exportar...)
│   └── AuditoriaLayout.vue        # layout d'edició amb pestanyes
├── pages/
│   ├── Index.vue, importar.vue, exportar.vue, apunts.vue, carregarAuditoria.vue, proves.vue
│   ├── checkList.vue              # generador del PDF v.15
│   ├── auditoria/                 # un fitxer per apartat de la check list
│   ├── pdfMake/, pdfMake2/        # generador PDF antic amb pdfmake (definicions de document dd0X_*.js)
├── components/                    # camps de formulari reutilitzables (inputSiNo, inputText, inputData,
│                                  #   inputOpcions*, inputCheckBox, inputSiNoObsrv), títols, rack, ajudes
├── store/
│   └── modul-auditoria/           # mòdul Vuex amb namespace `mAuditoria`
│       ├── _plantillaAuditoria.js # PLANTILLA (v.15) de l'objecte auditoria
│       ├── _plantillaRack.js      # plantilla d'un rack (sala de comunicacions)
│       ├── old/                   # plantilles v.13
│       └── state / mutations / actions / getters
└── statics/
    ├── js/_informeFrases.js       # regles per proposar frases de l'informe
    ├── js/_biblia.js              # textos d'ajuda (icona "i") de cada punt
    ├── js/pdfmake*, vfs_fonts.js  # pdfmake (generador antic)
    └── checkList/
        ├── paginesJPG/            # 15 pàgines de la plantilla de la check list en imatge
        ├── paginesJS/paginaXX.js  # pinten les respostes sobre cada pàgina, per coordenades
        ├── clases.js              # primitives de dibuix (cercle, quadrat...)
        └── pdfkit.standalone.js, blob-stream.js, canvas2pdf.js
```

## Funcionament intern

### Model de dades

- `state.auditories` és un array d'objectes auditoria. Cada auditoria nova es crea com a còpia profunda de `_plantillaAuditoria.js`, i `state.indexArrAuditories` indica quina s'està editant.
- Blocs principals de la plantilla: `dadesCentre`, `tareasRequeridas`, `instalacionsComunicacions` (sala, llocs de treball, LAN, firma biomètrica, gestió de torns...), `comunicacionsUnificades`, `seguretatInformacio`, `formacio`, `valoracions` i `accionsMillora`.
- A `src/statics/rutes objecte dades.txt` hi ha una llista (parcial i antiga) de les rutes de propietats.

### Camps de formulari

Els components `input*` reben `arrCamps`, que és la ruta de la propietat com a string d'array (p. ex. `"['dadesCentre', 'nomCentre']"`). En canviar el valor, fan `commit('mAuditoria/updateCamp', { arrProps, valor, objRack })`, que l'escriu a l'auditoria activa o, si es passa `objRack`, al rack corresponent. Fent doble clic a l'etiqueta, el valor torna a `null`.

### Afegir o canviar camps a la check list

1. Afegiu la propietat a `_plantillaAuditoria.js` (o a `_plantillaRack.js`).
2. Afegiu el component `input*` a la pàgina de `pages/auditoria/` corresponent, amb el seu `arrCamps`.
3. Si ha de sortir al PDF, pinteu-la al `paginaXX.js` de la pàgina adequada.
4. Si ha de generar frases a l'informe, afegiu la regla a `_informeFrases.js`. Si té ajuda, afegiu-la a `_biblia.js`.

Les auditories desades abans del canvi es poden posar al dia amb **Exportar (todas las auditorias) → Importar (Sustituir TODAS)**: la importació completa les propietats que falten a partir de la plantilla ([src/js/completarAuditoria.js](src/js/completarAuditoria.js)).

### Generació del PDF (v.15)

`checkList.vue` crea un document A4 amb `canvas2pdf` + `pdfkit` + `blob-stream`. Per a cada pàgina, posa de fons la imatge `paginesJPG/paginaXX.jpg` i crida la funció global `pintaPaginaXX(ctx, auditoria)`, que escriu textos i marques en coordenades fixes. El resultat es mostra en un `iframe`. Aquests scripts són globals perquè es carreguen des de `index.template.html`.

### Persistència

Quan es prem **Guardar**, les dades es desen al servidor del portàtil (`dades/auditories.json`, que no va al repositori) i també a `localStorage` com a còpia local. En obrir l'app, es carreguen del servidor, i si no respon, de `localStorage`. Vegeu [Dades compartides](#dades-compartides-portàtil-i-mòbil) i [servidor/README.md](servidor/README.md). Per fer còpies de seguretat o passar dades a un equip fora de la xarxa, feu servir **Exportar** (amb *todas las auditorias*) i **Importar**.

## Notes

- Interfície en castellà; codi i comentaris en català.
- `src/store/modul-auditoria/old/` (amb `__auditoriaPlantillaJMG.js`) i `pages/pdfMake*` es conserven com a referència o per compatibilitat.
- Configuració de Quasar: [`quasar.conf.js`](quasar.conf.js) ([documentació](https://v1.quasar.dev/quasar-cli/quasar-conf-js)).
