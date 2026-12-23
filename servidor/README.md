# Compartir les dades entre portàtil i mòbil

Branca: `sincronitzacio-dades` — data: 2026-12-03

## Problema
L'app desava les auditories al `localStorage` de cada navegador. Per això el mòbil i el portàtil tenien cadascun les seves pròpies dades. Volíem que tots dos veiessin i desessin **les mateixes** dades, sense fer servir cap base de dades al núvol.

## Solució
Un servidor petit en Node ([server.js](server.js)) que s'executa al portàtil amb PM2. Substitueix `serve`, que només servia fitxers. Fa tres coses:

- Serveix l'app compilada (`dist/spa`), igual que `serve -s`.
- `GET /api/auditories` → retorna `dades/auditories.json` (o `[]` si encara no existeix).
- `PUT /api/auditories` → desa les auditories a `dades/auditories.json`. Abans copia la versió anterior a `dades/auditories.bak.json`.

Detalls:
- Només fa servir mòduls de Node (`http`, `fs`, `path`, `os`), sense dependències, i funciona amb Node v16.20.2.
- Escolta a `0.0.0.0` al port `PORT` (per defecte 3003). En arrencar, mostra les adreces de la xarxa.
- Desa primer en un fitxer temporal i després el reanomena, de manera que una desada interrompuda no fa malbé el fitxer bo.
- Rebutja les dades que no són una llista JSON (error 400) i les de més de 50 MB (error 413).
- No deixa llegir fitxers de fora de `dist/spa` (error 403).
- La carpeta `dades/` és al `.gitignore`: les auditories reals no es pugen al repositori.

## Canvis fets
| Fitxer | Canvi |
|---|---|
| `servidor/server.js` | Nou: servidor de l'app i de l'API de dades |
| `package.json` | Script `npm run servidor` (per provar-lo sense PM2) |
| `.gitignore` | S'hi afegeix `/dades` |
| `src/layouts/MyLayout.vue`, `src/layouts/AuditoriaLayout.vue` | **Guardar** desa al `localStorage` i també al servidor (`PUT /api/auditories`). Si el servidor no respon, surt l'avís taronja «Només guardat en local» |
| `src/pages/Index.vue` | En obrir l'app, carrega primer del servidor. Si el servidor és buit o no respon, fa servir el `localStorage` (si no respon, mostra un avís) |
| `quasar.conf.js` | Proxy `/api` → `http://localhost:3003` per a `quasar dev` |

## Proves fetes
Amb una còpia aïllada del servidor (port 3013): lectura buida, desada, relectura amb accents, segona desada amb còpia `.bak`, JSON erroni → 400, rutes de l'app → `index.html`, ruta fora de `dist/spa` → 403. Totes correctes.

## Passos pendents (a fer manualment)
1. **Compilar:** `npx quasar build`. Quan el vaig llançar des de Claude va fallar amb `EPERM` per falta de permisos sobre `dist/`. Si torna a fallar, primer fer `pm2 stop Auditories_IA`.
2. **PM2:** a `C:\Users\1340\projectes\PM2\processos.config.js`, substituir l'entrada `Auditories_IA` per:
   ```js
   {
     name: "Auditories_IA",
     script: "C:\\Users\\1340\\projectes\\quasar\\auditoria_IA\\servidor\\server.js",
     cwd: "C:\\Users\\1340\\projectes\\quasar\\auditoria_IA",
     env: { PORT: 3003 },
     exec_mode: "fork"
   }
   ```
   No s'hi ha d'activar `watch`: cada desada canvia `dades/` i reiniciaria el procés.
3. **Reiniciar:** des de la carpeta `PM2`:
   ```
   pm2 delete Auditories_IA
   pm2 start processos.config.js --only Auditories_IA
   pm2 save
   pm2 logs Auditories_IA --lines 10
   ```
4. **Primera càrrega:** obrir `http://localhost:3003` al portàtil i prémer **Guardar**. Ha de sortir «Guardat al servidor (N auditories)». Així les dades del `localStorage` passen al servidor.
5. Provar-ho al mòbil (`http://192.168.7.113:3003`) i, si tot va bé, fer el commit a la branca `sincronitzacio-dades`.

## Què executo i quan
L'app té dues parts:
- **Frontend:** la carpeta `dist/spa`, amb l'HTML, el JS i el CSS. La genera `npx quasar build`.
- **Servidor:** `servidor/server.js`. Envia aquests fitxers al navegador i desa o retorna les dades. **L'arrenca PM2**, no l'has d'arrencar tu.

| Quan | Què |
|---|---|
| Només un cop | Canviar l'entrada `Auditories_IA` de PM2 i reiniciar-la (vegeu els passos pendents 2 i 3) |
| Cada cop que canviï el codi de l'app | `npx quasar build`. No cal tocar PM2 |
| Per fer-la servir | `http://localhost:3003` (portàtil) o `http://192.168.7.113:3003` (mòbil) |

Compte:
- `npm run build` **no** arrenca el servidor: compila, com `npx quasar build`. A més, la sintaxi `NODE_OPTIONS=...` d'aquest script no funciona a Windows.
- `npm run servidor` només serveix per provar el servidor sense PM2. Si PM2 ja és en marxa, falla perquè el port 3003 està ocupat.

## Ús diari
- Fer servir l'app sempre a través del port 3003, tant al portàtil (`http://localhost:3003`) com al mòbil (`http://<IP-portàtil>:3003`).
- Quan hi hagi canvis a l'app: `npx quasar build`. No cal reiniciar PM2.
- Abans de canviar de dispositiu: **Guardar** al que s'està fent servir i **recarregar la pàgina** a l'altre.

## Fotos de preguntes i apartats
Branca `fotos-preguntes`. Algunes preguntes i apartats tenen una icona de càmera. En prémer-la, es pot **fer una foto** o **triar-ne de la galeria o d'una carpeta** (se'n poden triar diverses alhora).

**On es desen.** Al portàtil:
```
dades/fotos/<uidAuditoria>/<clau>/<timestamp>_<aleatori>.jpg
```
La ruta de carpetes **és** l'associació amb la pregunta. La foto **no** es desa a l'objecte auditoria ni al `localStorage`.
- `uidAuditoria`: identificador estable de cada auditoria. Es genera un sol cop (en crear, importar o carregar una auditoria que no en té) i es desa amb les dades. **No** es fa servir `idAuditoria`, que és la posició a la llista i canvia quan se n'elimina una.
- `clau`:
  - **Preguntes:** la ruta `arrCamps` unida amb `__`, p. ex. `seguretatInformacio__suportsFisics__existeix`.
  - **Apartats:** `apartat__...`, p. ex. `apartat__sala__SAI`.
  - **Racks:** `rack_<uidRack>__apartat__rack`. `uidRack` és l'identificador estable de cada rack (es genera en crear-lo o en carregar un rack que no en té). No es fa servir el número del rack, que canvia quan se n'elimina un.

**Passar auditories amb fotos a un altre portàtil:** com que les fotos no són al JSON, cal fer servir **Exportar** amb «Incluir fotos (.zip)» i **Importar** aquest `.zip`. El zip porta el JSON i `fotos/<uidAuditoria>/<clau>/<nom>.jpg`; en importar-lo, les fotos s'envien al servidor nou amb la cua de fotos (sota el `uidAuditoria` final, també si l'auditoria s'afegeix com a còpia).

**Enviament en segon pla** ([src/boot/cuaFotos.js](../src/boot/cuaFotos.js)):
- **Reducció:** cada foto es redueix al mòbil (màxim 1600 px, JPEG, uns 300 KB) i es desa a la base de dades del navegador (IndexedDB). Després s'envia al servidor.
- **No bloqueja l'app:** es pot continuar treballant mentre s'envien.
- **Si falla un enviament:** es reintenta sol (5 s, 15 s, 30 s i després cada minut), i també quan torna la connexió o quan es torna a l'app. Les fotos pendents no es perden encara que es recarregui la pàgina.
- **Estat de cada foto:**
  - a la miniatura: spinner = a la cua o enviant-se; núvol taronja = no s'ha pogut enviar;
  - a la barra superior: «N fotos», amb **Reintentar ara** i **Cancel·lar totes**;
  - en tocar una miniatura: veure-la en gran, **Reintentar**, **Cancel·lar enviament** o **Eliminar**, segons si ja s'ha enviat.
- **Sense duplicats:** el mòbil genera el nom de la foto, i si un reenviament arriba dues vegades, el servidor sobreescriu el mateix fitxer.
- **No cal prémer Guardar** per a les fotos: es desen en el moment de fer-les.

**Eliminar una auditoria:** les seves fotos **no s'esborren**, sinó que es mouen a `dades/fotos_eliminades/<uid>_<moment>/`. Es poden recuperar movent la carpeta de nou a `dades/fotos/`. Recordeu prémer **Guardar** després d'eliminar una auditoria, com fins ara.

**API del servidor:**
| Petició | Què fa |
|---|---|
| `GET /api/fotos?auditoria=U` | Llista `{ clau: [noms] }` |
| `POST /api/fotos?auditoria=U&clau=K&nom=N` (cos JPEG) | Desa una foto (màxim 15 MB) |
| `DELETE /api/fotos?auditoria=U&clau=K&nom=N` | Esborra una foto |
| `DELETE /api/fotos?auditoria=U` | Mou totes les fotos de l'auditoria a `fotos_eliminades/` |
| `GET /fotos/U/K/N` | Serveix la imatge |
| `GET /api/xarxa` | Adreces IPv4 del portàtil en aquest moment: `{ port, adreces: [{ adreca, interficie, url }] }`, la més probable (wifi/LAN) primer. La fa servir el QR «Abrir en el móvil» |

Els noms es validen (`[A-Za-z0-9_-]`, i `.jpg` per al nom), i el servidor només accepta JPEG.

**Marcar una pregunta o un apartat nou:**
- **Pregunta** (`cmp_inputSiNoObsrv`): afegir l'atribut `fotos`, p. ex. `<cmp_inputSiNoObsrv fotos etiqueta="..." arrCamps="[...]" ... />`.
- **Apartat** (`cmp_Titol2` o `cmp_Titol1`): afegir `fotos="apartat__<nom>"`. La clau ha de ser única i no s'ha de canviar mai després, perquè les fotos ja fetes hi van associades.

## Limitacions
- El portàtil ha d'estar encès, amb PM2 en marxa i a la mateixa wifi que el mòbil.
- Guanya l'últim que desa. Si s'edita alhora als dos dispositius, es perden els canvis del primer que desa. La còpia `dades/auditories.bak.json` permet recuperar la versió anterior.
- Si el Firewall de Windows tenia la regla lligada a `serve` i no a Node, el primer cop pot tornar a demanar permís per al port 3003. Cal acceptar-lo per a xarxes privades.
- El `localStorage` de cada dispositiu continua com a còpia local de seguretat.
