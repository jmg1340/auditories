<template>
	<!-- Indicador global de fotos pendents d'enviar (nomes es veu si n'hi ha) -->
	<q-btn
		v-if="pendents.length > 0"
		flat
		dense
		no-caps
		icon="cloud_upload"
		:label="pendents.length + (pendents.length === 1 ? ' foto' : ' fotos')"
		class="q-mr-sm"
		:class="{ 'text-orange-4': ambErrors }"
	>
		<q-menu anchor="bottom right" self="top right">
			<q-list style="min-width: 270px">
				<q-item>
					<q-item-section>
						<q-item-label>{{ titol }}</q-item-label>
						<q-item-label caption>{{ explicacio }}</q-item-label>
					</q-item-section>
				</q-item>
				<q-separator />
				<q-item clickable v-close-popup @click="$cuaFotos.reintentar()">
					<q-item-section avatar><q-icon name="refresh" /></q-item-section>
					<q-item-section>Reintentar ara</q-item-section>
				</q-item>
				<q-item clickable v-close-popup @click="cancellarTotes">
					<q-item-section avatar><q-icon name="cancel" color="red-9" /></q-item-section>
					<q-item-section>Cancel·lar totes</q-item-section>
				</q-item>
			</q-list>
		</q-menu>
	</q-btn>
</template>

<script>
export default {
	name: 'CmpCuaFotos',

	computed: {
		pendents () {
			return this.$cuaFotos.estat.pendents
		},

		ambErrors () {
			return this.pendents.some((p) => p.estat === 'error' || p.estat === 'rebutjada')
		},

		titol () {
			const n = this.pendents.length
			return n === 1 ? '1 foto pendent d\'enviar' : n + ' fotos pendents d\'enviar'
		},

		explicacio () {
			if (this.pendents.some((p) => p.estat === 'enviant')) return 'Enviant al servidor...'
			if (this.pendents.some((p) => p.estat === 'rebutjada')) return 'El servidor n\'ha rebutjat alguna: obre-la per veure el motiu.'
			if (this.ambErrors) return 'Servidor no disponible. Es tornarà a intentar automàticament.'
			return 'A la cua.'
		}
	},

	methods: {
		cancellarTotes () {
			const n = this.pendents.length
			this.$q.dialog({
				title: 'Cancel·lar enviaments',
				message: 'Es descartaran ' + n + (n === 1 ? ' foto que encara no s\'ha enviat.' : ' fotos que encara no s\'han enviat.'),
				cancel: true,
				persistent: true
			}).onOk(() => {
				this.$cuaFotos.cancellarTotes()
			})
		}
	}
}
</script>
