<template>

	<!-- Popup d'ajuda (icona "i"): textos de src/statics/js/_biblia.js -->
	<q-card class="frases-help">
		<div class="frases-help__capcalera">
			<q-icon name="info" size="20px" class="q-mr-sm" />
			<div class="frases-help__titol">Biblia</div>
			<q-space />
			<q-btn icon="close" flat round dense size="sm" v-close-popup aria-label="Cerrar" />
		</div>

		<ul class="frases-help__llista">
			<li v-for="(obj, index) in arrFrases" :key="index" :class="{ 'frases-help__norma': obj.colorNorma }">
				{{ obj.frase }}
			</li>
		</ul>
	</q-card>

</template>

<style>
	.frases-help {
		width: 480px;
		max-width: 94vw;
		border-radius: 12px;
		overflow: hidden;
	}
	.frases-help__capcalera {
		display: flex;
		align-items: center;
		padding: 6px 6px 6px 14px;
		background: #e8f1fb;
		color: #0d47a1;
	}
	.frases-help__titol {
		font-size: 0.95rem;
		font-weight: 600;
		letter-spacing: 0.2px;
	}
	.frases-help__llista {
		margin: 0;
		padding: 10px 16px 12px 32px;
		max-height: 70vh;
		overflow-y: auto;
		font-size: 0.9rem;
		line-height: 1.4;
		color: #1f2933;
	}
	.frases-help__llista li + li {
		margin-top: 6px;
	}
	.frases-help__llista li::marker {
		color: #1565c0;
	}
	/* Frases marcades com a norma */
	.frases-help__norma {
		background: #fbf3dc;
		border-radius: 4px;
		padding: 2px 6px;
	}
</style>

<script>
export default {
	name: 'frasesDialog',

	props: ["alerta", 'arrFrases'],

	created () {
	},


	data () {
	  	return {
	  	}
  	},

}
</script>
