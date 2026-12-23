<template>

	<div class="columns items-center q-mt-md">
		<div class="row justify-center">
			<q-card class="aud-targeta">

				<cmp_Titol1 titol="Información inicial" />

				<q-card-section>

				<!-- <div class="row items-center">
					<div class="col-4 q-pr-sm text-left">
						id auditoria :
					</div>
					<div class="col-8">
						{{ idAuditoria }}
					</div>
				</div> -->
				<cmp_inputData etiqueta="Data:" arrCamps="['dadesCentre', 'data']" />
				<cmp_inputText etiqueta="Centre:" arrCamps="['dadesCentre', 'nomCentre']" />
				<cmp_inputText etiqueta="sector:" arrCamps="['dadesCentre', 'sector']" class="" />
				<cmp_inputText etiqueta="ID:" arrCamps="['dadesCentre', 'codi']" class="" />
				<cmp_inputText etiqueta="domicili:" arrCamps="['dadesCentre', 'domicili']" class="" />
				
				<cmp_inputText etiqueta="Tecnic:" arrCamps="['dadesCentre', 'tecnic']" class="" />
				<cmp_inputText etiqueta="DC:" arrCamps="['dadesCentre', 'DC']" class="" />
				<cmp_inputText etiqueta="interlocutors:" arrCamps="['dadesCentre', 'interlocutors']" class="" />
				</q-card-section>

			</q-card>

		</div>

		<cmp_informacioPrevia />


	</div>

</template>

<style>
	.borde {
		border: 2px solid red;
	}
</style>

<script>
	import cmp_inputText from "../../components/inputText"
	import cmp_inputSiNo from "../../components/inputSiNo"
	import cmp_inputData from "../../components/inputData"
	import cmp_informacioPrevia from "./informacio_previa"
	import cmp_Titol1 from "../../components/titol1"

export default {
	name: 'PageInfo',

	components: {
		cmp_inputText,
		cmp_inputSiNo,
		cmp_inputData,
		cmp_informacioPrevia,
		cmp_Titol1
	},

}
</script>
