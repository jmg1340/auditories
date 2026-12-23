<template>

	<!-- Popup del boto "Frases": propostes de frases per a l'informe (src/statics/js/_informeFrases.js) -->
	<q-card class="frases-dialog">
		<div class="frases-dialog__capcalera">
			<q-icon name="description" size="20px" class="q-mr-sm" />
			<div class="frases-dialog__titol">Propuesta de frases</div>
			<q-space />
			<q-btn icon="close" flat round dense size="sm" v-close-popup aria-label="Cerrar" />
		</div>

		<div class="frases-dialog__llista">
			<div v-if="!arrFrases || arrFrases.length === 0" class="text-grey-7">No hay frases para este apartado.</div>
			<!-- Les frases que comencen per "Normativa..." es marquen (colorNorma) -->
			<div
				v-for="(obj, index) in arrFrases"
				:key="index"
				class="frases-dialog__frase"
				:class="{ 'frases-dialog__frase--norma': obj.colorNorma }"
				v-html="obj.frase"
			/>
		</div>
	</q-card>

</template>

<style>
	.frases-dialog {
		width: 560px;
		max-width: 94vw;
		border-radius: 12px;
		overflow: hidden;
	}
	.frases-dialog__capcalera {
		display: flex;
		align-items: center;
		padding: 6px 6px 6px 14px;
		background: #e6f2f3;
		color: #0e6170;
	}
	.frases-dialog__titol {
		font-size: 0.95rem;
		font-weight: 600;
		letter-spacing: 0.2px;
	}
	.frases-dialog__llista {
		padding: 10px 12px 12px;
		max-height: 72vh;
		overflow-y: auto;
		font-size: 0.9rem;
		line-height: 1.4;
		color: #1f2933;
	}
	.frases-dialog__frase {
		padding: 6px 10px;
		border-left: 3px solid #b0bec5;
		background: #f7f9fa;
		border-radius: 0 6px 6px 0;
	}
	.frases-dialog__frase + .frases-dialog__frase {
		margin-top: 6px;
	}
	.frases-dialog__frase--norma {
		border-left-color: #e0a800;
		background: #fbf3dc;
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
