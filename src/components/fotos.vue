<template>
	<!--
		Fotos associades a una pregunta o apartat.
		- La clau es calcula a partir d'arrCamps (preguntes) o de `clau` (apartats), amb un `prefix` opcional (racks).
		- nomesBoto: nomes el boto de camera (per posar-lo al costat de l'etiqueta o del titol).
		- nomesMiniatures: nomes les miniatures (per posar-les a sota).
	-->
	<span class="cmp-fotos" :class="{ 'cmp-fotos--miniatures': nomesMiniatures }">

		<!-- BOTO DE CAMERA amb menu: fer foto / triar de la galeria -->
		<template v-if="!nomesMiniatures">
			<q-btn
				round
				dense
				flat
				size="sm"
				icon="photo_camera"
				:color="colorBoto || 'blue-10'"
				:loading="processant"
				:disable="!uid"
				@click.native.stop
				@dblclick.native.stop
			>
				<q-badge v-if="total > 0" floating :color="hiHaPendents ? 'orange-9' : 'blue-10'" :label="total" />
				<q-menu anchor="bottom left" self="top left">
					<div class="column q-py-xs" style="min-width: 250px">
						<!-- Les etiquetes <label for> obren el selector de fitxers directament (mes fiable al mobil) -->
						<label :for="idCamera" class="cmp-fotos__opcio" v-close-popup>
							<q-icon name="photo_camera" size="sm" class="q-mr-md" />Fer una foto
						</label>
						<label :for="idGaleria" class="cmp-fotos__opcio" v-close-popup>
							<q-icon name="photo_library" size="sm" class="q-mr-md" />Triar de la galeria / carpeta
						</label>
					</div>
				</q-menu>
			</q-btn>

			<input :id="idCamera" type="file" accept="image/*" capture="environment" class="cmp-fotos__input" @change="fitxersTriats">
			<input :id="idGaleria" type="file" accept="image/*" multiple class="cmp-fotos__input" @change="fitxersTriats">
		</template>

		<!-- MINIATURES -->
		<div v-if="!nomesBoto && llista.length > 0" class="row q-gutter-xs q-py-xs" @click.stop @dblclick.stop>
			<div
				v-for="foto in llista"
				:key="foto.nom"
				class="cmp-fotos__miniatura"
				@click="obrir(foto)"
			>
				<img :src="foto.url" alt="foto">
				<div v-if="foto.estat !== 'enviada'" class="cmp-fotos__estat">
					<q-spinner v-if="foto.estat === 'enviant' || foto.estat === 'pendent'" color="white" size="20px" />
					<q-icon v-else name="cloud_off" color="orange-5" size="22px" />
				</div>
			</div>
		</div>

		<!-- FOTO GRAN -->
		<q-dialog v-model="dialeg">
			<q-card v-if="seleccionada" style="width: 95vw; max-width: 900px">
				<img :src="seleccionada.url" class="cmp-fotos__gran" alt="foto">

				<q-card-section v-if="seleccionada.estat !== 'enviada'" class="q-py-sm text-orange-10">
					<q-icon :name="seleccionada.estat === 'enviant' ? 'cloud_upload' : 'cloud_off'" class="q-mr-xs" />
					{{ textEstat(seleccionada) }}
				</q-card-section>

				<q-card-actions align="right">
					<template v-if="seleccionada.estat !== 'enviada'">
						<q-btn
							v-if="seleccionada.estat !== 'enviant'"
							flat
							no-caps
							icon="refresh"
							label="Reintentar"
							@click="$cuaFotos.reintentar(seleccionada.id)"
						/>
						<q-btn flat no-caps color="orange-10" icon="cancel" label="Cancel·lar enviament" @click="cancellar(seleccionada)" />
					</template>
					<q-btn v-else flat no-caps color="red-9" icon="delete" label="Eliminar" @click="eliminar(seleccionada)" />
					<q-btn flat no-caps label="Tancar" v-close-popup />
				</q-card-actions>
			</q-card>
		</q-dialog>

	</span>
</template>

<style>
	.cmp-fotos {
		position: relative;
		display: inline-block;
	}
	.cmp-fotos--miniatures {
		display: block;
	}
	.cmp-fotos__input {
		position: absolute;
		width: 1px;
		height: 1px;
		opacity: 0;
		overflow: hidden;
		pointer-events: none;
	}
	.cmp-fotos__opcio {
		display: flex;
		align-items: center;
		padding: 10px 16px;
		cursor: pointer;
		font-size: 15px;
	}
	.cmp-fotos__opcio:hover {
		background: rgba(0, 0, 0, 0.06);
	}
	.cmp-fotos__miniatura {
		position: relative;
		width: 64px;
		height: 64px;
		border-radius: 4px;
		overflow: hidden;
		cursor: pointer;
		background: #ddd;
		box-shadow: 0 1px 3px rgba(0, 0, 0, 0.4);
	}
	.cmp-fotos__miniatura img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}
	.cmp-fotos__estat {
		position: absolute;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		background: rgba(0, 0, 0, 0.45);
	}
	.cmp-fotos__gran {
		display: block;
		width: 100%;
		max-height: 75vh;
		object-fit: contain;
		background: #000;
	}
</style>

<script>
import { reduirImatge } from "../js/reduirImatge"

export default {
	name: 'CmpFotos',

	props: {
		clau: String, // clau explicita (apartats)
		arrCamps: String, // ruta de la pregunta, en el mateix format que els inputs
		prefix: String, // p. ex. "rack2"
		nomesBoto: Boolean,
		nomesMiniatures: Boolean,
		colorBoto: String
	},

	data () {
		return {
			processant: false,
			dialeg: false,
			nomSeleccionat: null
		}
	},

	watch: {
		uid: {
			immediate: true,
			handler (uid) {
				if (uid) this.$cuaFotos.carregarServidor(uid)
			}
		}
	},

	computed: {
		uid () {
			const mA = this.$store.state.mAuditoria
			const auditoria = mA.auditories[mA.indexArrAuditories]
			return auditoria ? auditoria.uidAuditoria : null
		},

		clauFinal () {
			// eslint-disable-next-line no-eval
			const base = this.clau || eval(this.arrCamps).join('__')
			return ((this.prefix ? this.prefix + '__' : '') + base).replace(/[^A-Za-z0-9_-]/g, '_')
		},

		idCamera () {
			return 'cmp-fotos-' + this._uid + '-camera'
		},

		idGaleria () {
			return 'cmp-fotos-' + this._uid + '-galeria'
		},

		// Fotos d'aquesta clau: les del servidor i les pendents de la cua
		llista () {
			const estat = this.$cuaFotos.estat
			const resultat = []
			const noms = {}

			if (estat.uidServidor === this.uid) {
				(estat.servidor[this.clauFinal] || []).forEach((nom) => {
					noms[nom] = true
					resultat.push({
						nom,
						estat: 'enviada',
						url: this.$cuaFotos.urlFotoServidor(this.uid, this.clauFinal, nom)
					})
				})
			}

			estat.pendents.forEach((p) => {
				if (p.uid !== this.uid || p.clau !== this.clauFinal || noms[p.nom]) return
				resultat.push({
					id: p.id,
					nom: p.nom,
					estat: p.estat,
					intents: p.intents,
					error: p.error,
					url: p.url
				})
			})

			return resultat.sort((a, b) => (a.nom < b.nom ? -1 : 1))
		},

		total () {
			return this.llista.length
		},

		hiHaPendents () {
			return this.llista.some((f) => f.estat !== 'enviada')
		},

		seleccionada () {
			return this.llista.find((f) => f.nom === this.nomSeleccionat) || null
		}
	},

	methods: {
		fitxersTriats (event) {
			const fitxers = Array.prototype.slice.call(event.target.files || [])
			event.target.value = '' // per poder tornar a triar el mateix fitxer
			if (fitxers.length === 0) return

			const uid = this.uid
			const clau = this.clauFinal
			if (!uid) return

			this.processant = true
			let errors = 0

			// Es redueixen d'una en una (moltes fotos grans alhora poden esgotar la memoria del mobil)
			fitxers.reduce((cadena, fitxer) => cadena.then(() =>
				reduirImatge(fitxer)
					.then((blob) => this.$cuaFotos.afegir(uid, clau, blob))
					.catch((e) => {
						console.log('Error preparant la foto:', e)
						errors++
					})
			), Promise.resolve())
				.then(() => {
					this.processant = false
					if (errors > 0) {
						this.$q.notify({
							color: 'red-8',
							textColor: 'white',
							message: errors === 1 ? "No s'ha pogut llegir una de les imatges." : "No s'han pogut llegir " + errors + ' imatges.',
							position: 'top',
							timeout: 3000
						})
					}
				})
		},

		obrir (foto) {
			this.nomSeleccionat = foto.nom
			this.dialeg = true
		},

		textEstat (foto) {
			switch (foto.estat) {
				case 'enviant': return 'Enviant al servidor...'
				case 'pendent': return 'Pendent d\'enviar.'
				case 'rebutjada': return 'El servidor l\'ha rebutjada: ' + (foto.error || '')
				default: return 'No s\'ha pogut enviar (' + (foto.error || 'error') + '). Es tornarà a intentar automàticament.'
			}
		},

		cancellar (foto) {
			this.dialeg = false
			this.$cuaFotos.cancellar(foto.id)
		},

		eliminar (foto) {
			this.$q.dialog({
				title: 'Eliminar foto',
				message: 'Segur que vols eliminar aquesta foto?',
				cancel: true,
				persistent: true
			}).onOk(() => {
				this.$cuaFotos.eliminarDelServidor(this.uid, this.clauFinal, foto.nom)
					.then(() => { this.dialeg = false })
					.catch((e) => {
						console.log('Error eliminant la foto:', e)
						this.$q.notify({
							color: 'red-8',
							textColor: 'white',
							message: "No s'ha pogut eliminar la foto (servidor no disponible?)",
							position: 'top',
							timeout: 3000
						})
					})
			})
		}
	}
}
</script>
