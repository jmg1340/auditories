<template>

	<div class="columns items-center q-mt-md">
		<div class="row justify-center">


			<q-card class="aud-targeta">


				<!-- SALA DE COMUNICACIONES -->
				<cmp_Titol1 titol="Sala de comunicaciones">

				<q-btn
					dense
					noCaps
					label="Frases"
					@click="construirFrases('instalaciones-sala')"
					outline
					size="sm"
					color="white"
				/>

				<q-icon
					size="sm"
					name="info"
					flat
					rounded
					@click="construirHelp('existe sala')"
					class="cursor-pointer q-ml-sm"
					color="white"
				/>

				</cmp_Titol1>

				<q-card-section>



					<!-- <cmp_inputSiNo
						etiqueta="Existe sala? "
						etiqV="Sí"
						etiqF="No"
						arrCamps="['instalacionsComunicacions', 'sala', 'existeix']"
						help="existe sala"
					/> -->

					<cmp_inputSiNo
						etiqueta="ES UN CENTRO SECUNDARIO? "
						etiqV="Sí"
						etiqF="No"
						arrCamps="['instalacionsComunicacions', 'sala', 'centreSecundari', 'existeix']"
					/>

					<cmp_inputText etiqueta="ID CENTRO PRINCIPAL:" arrCamps="['instalacionsComunicacions', 'sala', 'centreSecundari', 'idCentrePrincipal']" />


				</q-card-section>




				<!-- ACCESIBILIDAD -->

				<q-card class="col-sm-6 col q-mb-md">

					<cmp_Titol2 titol="Accesibilidad sala" info="" fotos="apartat__sala__accessibilitat"/>

					<q-card-section>
						<cmp_inputSiNoObsrv
							etiqueta="CERRADURA ACCESO SALA?"
							arrCamps="['instalacionsComunicacions', 'sala', 'accessibilitat', 'cerraduraPorta', 'existeix']"
							arrCampsDos="['instalacionsComunicacions', 'sala', 'accessibilitat', 'cerraduraPorta', 'observacions']"
						/>

						<cmp_inputOpcionsUnicaResposta
							etiqueta="ESTADO CERRADURA SALA:"
							propOpcions="oberta_tancada"
							arrCamps="['instalacionsComunicacions', 'sala', 'accessibilitat', 'estatPorta']"
						/>

						
						<!-- <q-btn
							dense
							icon="info"
							flat
							rounded
							@click="construirHelp('zona paso libre sala')"
							class="col q-ml-md"
							color="blue-9"
						/> -->

						<cmp_inputSiNoObsrv
							etiqueta="ZONA PASO LIBRE SALA ?"
							arrCamps="['instalacionsComunicacions', 'sala', 'accessibilitat', 'zonaPasLliure', 'existeix']"
							arrCampsDos="['instalacionsComunicacions', 'sala', 'accessibilitat', 'zonaPasLliure', 'observacions']"
							help="zona paso libre sala"
						/>

					</q-card-section>
				</q-card>



				<!-- WAN PROVEEDOR EXTERNO -->

				<q-card class="col-sm-6 col q-mb-md">

					<cmp_Titol2 titol="WAN proveedor externo" fotos="apartat__sala__WAN">

					<q-btn
						dense
						noCaps
						label="Frases"
						@click="construirFrases('instalaciones-proveedorWAN')"
						outline
						size="sm"
						color="grey-8"
					/>

					</cmp_Titol2>

					<q-card-section>
						<cmp_inputOpcionsUnicaResposta
							etiqueta="ESTADO GENERAL INSTALACIÓN:"
							propOpcions="moltBe_moltMalament"
							arrCamps="['instalacionsComunicacions', 'sala', 'proveidorWAN', 'estatInstalacio']"
							help="wan estado general"
						/>

						<cmp_inputSiNoObsrv
							etiqueta="INSTALACIONES OBSOLETAS ?"
							arrCamps="['instalacionsComunicacions', 'sala', 'proveidorWAN', 'instalacionsObsoletes', 'existeix']"
							arrCampsDos="['instalacionsComunicacions', 'sala', 'proveidorWAN', 'instalacionsObsoletes', 'observacions']"
						/>

						<cmp_inputSiNoObsrv
							etiqueta="ID LINEA PRINCIPAL ?"
							arrCamps="['instalacionsComunicacions', 'sala', 'proveidorWAN', 'idLinia1', 'existeix']"
							arrCampsDos="['instalacionsComunicacions', 'sala', 'proveidorWAN', 'idLinia1', 'observacions']"
							help="wan ID linea"
						/>

						<cmp_inputSiNoObsrv
							etiqueta="ID LINEA BACKUP ?"
							arrCamps="['instalacionsComunicacions', 'sala', 'proveidorWAN', 'idLinia2', 'existeix']"
							arrCampsDos="['instalacionsComunicacions', 'sala', 'proveidorWAN', 'idLinia2', 'observacions']"
							help="wan ID linea"
						/>

						<cmp_inputOpcionsUnicaResposta
							etiqueta="ESTADO CONVERTIDOR MEDIOS PPAL:"
							propOpcions="moltBe_moltMalament"
							arrCamps="['instalacionsComunicacions', 'sala', 'proveidorWAN', 'estatConvertidorLinia1']"
							help="wan estado convertidor medios"
						/>

						<cmp_inputOpcionsUnicaResposta
							etiqueta="ESTADO CONVERTIDOR MEDIOS BACKUP:"
							propOpcions="moltBe_moltMalament"
							arrCamps="['instalacionsComunicacions', 'sala', 'proveidorWAN', 'estatConvertidorLinia2']"
							help="wan estado convertidor medios"
						/>

					</q-card-section>
				</q-card>




				<!-- RACKS -->

				<q-card class="col-sm-6 col q-mb-md ">

					<cmp_Titol2 titol="RACKS" />

					<q-card-section>

						<cmp_inputText etiqueta="Nº RACKS:" arrCamps="['instalacionsComunicacions', 'sala', 'numRacks']" />

						<cmp_inputSiNoObsrv
							etiqueta="Nº RACKS ADECUADO?"
							arrCamps="['instalacionsComunicacions', 'sala', 'numRacksAdecuat', 'existeix']"
							arrCampsDos="['instalacionsComunicacions', 'sala', 'numRacksAdecuat', 'observacions']"
						/>

					</q-card-section>

					<!-- <q-card-section v-for="(rack, indexRack) in arrRacks" :key="indexRack" class="bg-grey-2"> -->
					<q-card-section class="aud-racks">


						<q-expansion-item v-for="(rack, indexRack) in arrRacks" :key="rack.uidRack || indexRack" dense class="aud-rack q-mb-sm" header-class="aud-rack__capcalera">
							<template v-slot:header>
								<!-- 								
								<q-item-section avatar>
									<q-avatar icon="view_array" color="warning" text-color="white" />
								</q-item-section> 
								-->

								<q-item-section class="text-subtitle1 text-weight-bold">
									<div class="row items-center no-wrap">
										Rack nº {{ indexRack + 1 }}
										<!-- Fotos del rack (les miniatures es veuen dins del rack) -->
										<cmp_fotos v-if="rack.uidRack" nomesBoto clau="apartat__rack" :prefix="'rack_' + rack.uidRack" class="q-ml-sm" />
									</div>
								</q-item-section>

								<q-item-section side>
									<div class="row items-center">
										<q-btn
											dense
											round
											icon="delete"
											@click="eliminarRack(indexRack)"
											flat
											class="q-ml-md"
											color="grey-7"
										/>
									</div>
								</q-item-section>
							</template>

							<cmp_rack :objRack="rack" :numRack="indexRack + 1" />

						</q-expansion-item>




<!-- 
							<div class="text-h6 bg-indigo-10 text-white q-pa-md q-mb-sm">
								Rack nº {{ indexRack + 1 }}
								<q-btn
									dense
									round
									icon="delete"
									@click="eliminarRack(indexRack)"
									class="q-ml-md"
									color="grey-7"
								/>

							</div>

							<cmp_rack :objRack="rack" :numRack="indexRack + 1" />
 -->
					</q-card-section>
				</q-card>




				<!-- SAI -->

				<q-card class="col-sm-6 col q-mb-md">

					<cmp_Titol2 titol="SAI" fotos="apartat__sala__SAI">

					<q-btn
						dense
						noCaps
						label="Frases"
						@click="construirFrases('instalaciones-SAI')"
						outline
						size="sm"
						color="grey-8"
					/>

					</cmp_Titol2>

					<q-card-section>
						<cmp_inputOpcionsMultipleResposta
							etiqueta="TIPO:"
							arrEtiquetes="['SAI', 'Regleta protegida']"
							arrArrelCamps="['instalacionsComunicacions', 'sala', 'SAI', 'tipus']"
							arrCampsFinals="['SAI', 'RegletaProtegida']"
						/>

						<cmp_inputText
							etiqueta="OBSERVACIONES TIPO:"
							arrCamps="['instalacionsComunicacions', 'sala', 'SAI', 'tipus', 'observacions']"
						/>

						<q-separator />

						<cmp_inputOpcionsUnicaResposta
							etiqueta="ESTADO SAI:"
							propOpcions="moltBe_moltMalament"
							arrCamps="['instalacionsComunicacions', 'sala', 'SAI', 'estatSAI']"
							help="sai estado general"
						/>

						<q-separator />

						<cmp_inputSiNo
							etiqueta="CONEXION A SWITCH? "
							etiqV="Sí"
							etiqF="No"
							arrCamps="['instalacionsComunicacions', 'sala', 'SAI', 'connexioSwitch', 'existeix']"
							:deshabilitat="true"
						/>


						<cmp_inputOpcionsMultipleResposta
							etiqueta="CONECTADO A:"
							arrEtiquetes="['PUERTO SW1Gi26']"
							arrArrelCamps="['instalacionsComunicacions', 'sala', 'SAI', 'connexioSwitch']"
							arrCampsFinals="['connexioPortSW1Gi26']"
							:deshabilitat="true"
						/>


						<cmp_inputText etiqueta="OTRA CONEXION - SW:" arrCamps="['instalacionsComunicacions', 'sala', 'SAI', 'connexioSwitch', 'connexio', 'SW']" :deshabilitat="true"/>

						<cmp_inputText etiqueta="OTRA CONEXION - PUERTO:" arrCamps="['instalacionsComunicacions', 'sala', 'SAI', 'connexioSwitch', 'connexio', 'port']" :deshabilitat="true"/>

						<q-separator />



						<cmp_inputOpcionsUnicaResposta
							etiqueta="INSTALACIÓN SAI:"
							propOpcions="ubicacioSAI"
							arrCamps="['instalacionsComunicacions', 'sala', 'SAI', 'instalacioSAI']"
						/>

						<q-card class="q-mt-md bg-yellow-1">
							<q-card-section>
								ELEMENTS CONNECTATS AL SAI
							</q-card-section>
							<q-card-section>
								<cmp_inputOpcionsMultipleResposta
									etiqueta="SAI - Elementos:"
									arrEtiquetes="['router', 'Router NFS', 'router4G', 'Switch1', 'Switch2', 'Switch3', 'Convertidor Medios 1', 'Convertidor Medios 2', 'Hilo Musical', 'Raspberry', 'Ampli Hilo M.']"
									arrArrelCamps="['instalacionsComunicacions', 'sala', 'SAI', 'elementsConnectatsSAI']"
									arrCampsFinals="['router', 'routerNFS', 'router4G', 'switch1', 'switch2', 'switch3', 'convertidorLinia1', 'convertidorLinia2', 'filMusical', 'raspberry', 'ampliFilM']"
								/>
							</q-card-section>
						</q-card>
						
						<q-card class="q-mt-md bg-orange-2">
							<q-card-section>
								<q-icon
									dense
									name="info"
									flat
									rounded
									@click="construirHelp('sai regleta')"
									class="col-auto q-ml-md"
									color="blue-9"
								/>

								ELEMENTS CONNECTATS A REGLETA NETA
							</q-card-section>
							<q-card-section>
								<cmp_inputOpcionsMultipleResposta
									etiqueta="NETA - Elementos:"
									arrEtiquetes="['router', 'Router NFS', 'router4G', 'Switch1', 'Switch2', 'Switch3', 'Convertidor Medios 1', 'Convertidor Medios 2', 'Hilo Musical', 'Raspberry', 'Ampli Hilo M.']"
									arrArrelCamps="['instalacionsComunicacions', 'sala', 'SAI', 'elementsRegletaNeta']"
									arrCampsFinals="['router', 'routerNFS', 'router4G', 'switch1', 'switch2', 'switch3', 'convertidorLinia1', 'convertidorLinia2', 'filMusical', 'raspberry', 'ampliFilM']"
								/>
							</q-card-section>
						</q-card>
						
						<q-card class="q-mt-md bg-brown-1">
							<q-card-section>
								<q-icon
									dense
									name="info"
									flat
									rounded
									@click="construirHelp('sai regleta')"
									class="col-auto q-ml-md"
									color="blue-9"
								/>

								ELEMENTS CONNECTATS A REGLETA BRUTA
							</q-card-section>
							<q-card-section>
								<cmp_inputOpcionsMultipleResposta
									etiqueta="BRUTA - Elementos:"
									arrEtiquetes="['router', 'Router NFS', 'router4G', 'Switch1', 'Switch2', 'Switch3', 'Convertidor Medios 1', 'Convertidor Medios 2', 'Hilo Musical', 'Raspberry', 'Ampli Hilo M.']"
									arrArrelCamps="['instalacionsComunicacions', 'sala', 'SAI', 'elementsRegletaBruta']"
									arrCampsFinals="['router', 'routerNFS', 'router4G', 'switch1', 'switch2', 'switch3', 'convertidorLinia1', 'convertidorLinia2', 'filMusical', 'raspberry', 'ampliFilM']"
								/>
							</q-card-section>
						</q-card>
						
						<q-card class="q-mt-md bg-brown-1">
							<q-card-section>
								ELEMENTS SENSE VERIFICAR
							</q-card-section>
							<q-card-section>
								<cmp_inputOpcionsMultipleResposta
									etiqueta="SENSE V. - Elementos:"
									arrEtiquetes="['router', 'Router NFS', 'router4G', 'Switch1', 'Switch2', 'Switch3', 'Convertidor Medios 1', 'Convertidor Medios 2', 'Hilo Musical', 'Raspberry', 'Ampli Hilo M.']"
									arrArrelCamps="['instalacionsComunicacions', 'sala', 'SAI', 'elementsSenseVerificar']"
									arrCampsFinals="['router', 'routerNFS', 'router4G', 'switch1', 'switch2', 'switch3', 'convertidorLinia1', 'convertidorLinia2', 'filMusical', 'raspberry', 'ampliFilM']"
								/>
							</q-card-section>
						</q-card>
						
						<q-card class="q-mt-md bg-brown-1">
							<q-card-section>
								ALTRES ELEMENTS
							</q-card-section>
							<q-card-section>
								<cmp_inputText etiqueta="Elemento1:" arrCamps="['instalacionsComunicacions', 'sala', 'SAI', 'altresElements', 'element1', 'nom']" />

								<cmp_inputOpcionsMultipleResposta
									etiqueta="Conexiones:"
									arrEtiquetes="['SAI', 'R. Limpia', 'R. Sucia', 'Sin verificar']"
									arrArrelCamps="['instalacionsComunicacions', 'sala', 'SAI', 'altresElements', 'element1', 'connexio']"
									arrCampsFinals="['SAI', 'RNeta', 'RBruta', 'SenseVerificar']"
								/>
							</q-card-section>
							<q-card-section>
								<cmp_inputText etiqueta="Elemento2:" arrCamps="['instalacionsComunicacions', 'sala', 'SAI', 'altresElements', 'element2', 'nom']" />

								<cmp_inputOpcionsMultipleResposta
									etiqueta="Conexiones:"
									arrEtiquetes="['SAI', 'R. Limpia', 'R. Sucia', 'Sin verificar']"
									arrArrelCamps="['instalacionsComunicacions', 'sala', 'SAI', 'altresElements', 'element2', 'connexio']"
									arrCampsFinals="['SAI', 'RNeta', 'RBruta', 'SenseVerificar']"
								/>
							</q-card-section>
							<q-card-section>
								<cmp_inputText etiqueta="Elemento3:" arrCamps="['instalacionsComunicacions', 'sala', 'SAI', 'altresElements', 'element3', 'nom']" />

								<cmp_inputOpcionsMultipleResposta
									etiqueta="Conexiones:"
									arrEtiquetes="['SAI', 'R. Limpia', 'R. Sucia', 'Sin verificar']"
									arrArrelCamps="['instalacionsComunicacions', 'sala', 'SAI', 'altresElements', 'element3', 'connexio']"
									arrCampsFinals="['SAI', 'RNeta', 'RBruta', 'SenseVerificar']"
								/>
							</q-card-section>
							<q-card-section>
								<cmp_inputText etiqueta="Elemento4:" arrCamps="['instalacionsComunicacions', 'sala', 'SAI', 'altresElements', 'element4', 'nom']" />

								<cmp_inputOpcionsMultipleResposta
									etiqueta="Conexiones:"
									arrEtiquetes="['SAI', 'R. Limpia', 'R. Sucia', 'Sin verificar']"
									arrArrelCamps="['instalacionsComunicacions', 'sala', 'SAI', 'altresElements', 'element4', 'connexio']"
									arrCampsFinals="['SAI', 'RNeta', 'RBruta', 'SenseVerificar']"
								/>
							</q-card-section>
							<q-card-section>
								<cmp_inputText etiqueta="Elemento5:" arrCamps="['instalacionsComunicacions', 'sala', 'SAI', 'altresElements', 'element5', 'nom']" />

								<cmp_inputOpcionsMultipleResposta
									etiqueta="Conexiones:"
									arrEtiquetes="['SAI', 'R. Limpia', 'R. Sucia', 'Sin verificar']"
									arrArrelCamps="['instalacionsComunicacions', 'sala', 'SAI', 'altresElements', 'element5', 'connexio']"
									arrCampsFinals="['SAI', 'RNeta', 'RBruta', 'SenseVerificar']"
								/>
							</q-card-section>
							<q-card-section>
								<cmp_inputText etiqueta="Elemento6:" arrCamps="['instalacionsComunicacions', 'sala', 'SAI', 'altresElements', 'element6', 'nom']" />

								<cmp_inputOpcionsMultipleResposta
									etiqueta="Conexiones:"
									arrEtiquetes="['SAI', 'R. Limpia', 'R. Sucia', 'Sin verificar']"
									arrArrelCamps="['instalacionsComunicacions', 'sala', 'SAI', 'altresElements', 'element6', 'connexio']"
									arrCampsFinals="['SAI', 'RNeta', 'RBruta', 'SenseVerificar']"
								/>
							</q-card-section>


						</q-card>
						


					</q-card-section>
				</q-card>




				<!-- ASPECTO / CLIMATIZACION / LATIGUILLOS / BAJAS INVENTARIO -->

				<q-card class="col-sm-6 col q-mb-md">

					<cmp_Titol2 titol="Aspecto / Climatización / Latiguillos...">

					<q-btn
						dense
						noCaps
						label="Frases"
						@click="construirFrases('instalaciones-asepectoClimatizacionLatiguillos')"
						outline
						size="sm"
						color="grey-8"
					/>

					</cmp_Titol2>

					<q-card-section>
						<cmp_inputOpcionsUnicaResposta
							etiqueta="ASPECTO LIMPIEZA SALA:"
							propOpcions="moltBe_moltMalament"
							arrCamps="['instalacionsComunicacions', 'sala', 'aspecteSala']"
						/>

						<cmp_inputSiNoObsrv
							fotos
							etiqueta="CLIMATIZACIÓN SALA ?"
							arrCamps="['instalacionsComunicacions', 'sala', 'climatitzacio', 'existeix']"
							arrCampsDos="['instalacionsComunicacions', 'sala', 'climatitzacio', 'observacions']"
						/>

						<cmp_inputSiNoObsrv
							etiqueta="VENTILACIÓN SALA ?"
							arrCamps="['instalacionsComunicacions', 'sala', 'ventilacio', 'existeix']"
							arrCampsDos="['instalacionsComunicacions', 'sala', 'ventilacio', 'observacions']"
						/>

						<cmp_inputSiNoObsrv
							etiqueta="LATIGUILLOS RESERVA ?"
							arrCamps="['instalacionsComunicacions', 'sala', 'latiguillos', 'existeix']"
							arrCampsDos="['instalacionsComunicacions', 'sala', 'latiguillos', 'observacions']"
						/>

						<cmp_inputSiNoObsrv
							fotos
							etiqueta="ELEMENTOS DE BAJA INVENTARIO ?"
							arrCamps="['instalacionsComunicacions', 'sala', 'elementsBaixaInventari', 'existeix']"
							arrCampsDos="['instalacionsComunicacions', 'sala', 'elementsBaixaInventari', 'observacions']"
							help="elementos baja inventario"
						/>

					</q-card-section>
				</q-card>





			</q-card>
		</div>






		<q-dialog v-model="alertaFrases">
			<cmp_frasesDialog  :arrFrases="arrFrases" />
		</q-dialog>


		<q-dialog v-model="alertaHelp">
			<cmp_frasesHelp  :arrFrases="arrFrases" />
		</q-dialog>


	</div>

</template>

<style>
	.borde {
		border: 2px solid red;
	}
</style>

<script>
import cmp_Titol1 from "../../components/titol1"
import cmp_Titol2 from "../../components/titol2"
import cmp_inputText from "../../components/inputText"
import cmp_inputSiNo from "../../components/inputSiNo"
import cmp_inputSiNoObsrv from "../../components/inputSiNoObsrv"
import cmp_inputOpcionsUnicaResposta from "../../components/inputOpcionsUnicaResposta"
import cmp_inputOpcionsMultipleResposta from "../../components/inputOpcionsMultipleResposta"
import cmp_rack from "../../components/rack"
import cmp_fotos from "../../components/fotos"
import cmp_frasesDialog from "../../components/frasesDialog"
import cmp_frasesHelp from "../../components/frasesHelp"

import {frasesInforme} from "../../statics/js/_informeFrases.js"
import {frasesHelp} from "../../statics/js/_biblia.js"

export default {
	name: 'PageInstalacions',

	components: {
		cmp_Titol1,
		cmp_Titol2,
		cmp_inputText,
		cmp_inputSiNo,
		cmp_inputSiNoObsrv,
		cmp_inputOpcionsUnicaResposta,
		cmp_inputOpcionsMultipleResposta,
		cmp_rack,
		cmp_fotos,
		cmp_frasesDialog,
		cmp_frasesHelp
	},

	created () {
		// this.assignarAuditoriaSeleccionada()
	},


	data () {
		return {
			arrFrases: null,
			alertaFrases: false,
			alertaHelp: false
		}
	},

  	methods : {
			eliminarRack: function(indexRack) {


				this.$q.dialog({
	        title: 'Confirmar',
	        message: 'Eliminamos RACK ' + (indexRack + 1) + ' (y sus fotos)?',
	        cancel: true,
	        persistent: true
	      }).onOk(() => {
	        // Les fotos del rack tambe s'eliminen (si no, quedarien orfes al servidor)
	        const rack = this.arrRacks[indexRack]
	        const uidAuditoria = this.$store.state.mAuditoria.auditories[this.$store.state.mAuditoria.indexArrAuditories].uidAuditoria
	        if (rack && rack.uidRack && uidAuditoria) {
	          this.$cuaFotos.eliminarClau(uidAuditoria, "rack_" + rack.uidRack + "__apartat__rack")
	        }
	        this.$store.dispatch("mAuditoria/actEliminarRack", indexRack)
	      }).onOk(() => {
	        // console.log('>>>> second OK catcher')
	      }).onCancel(() => {
	        // console.log('>>>> Cancel')
	      }).onDismiss(() => {
	        // console.log('I am triggered on both OK and Cancel')
	      })

  		},


			construirFrases: function (apartat) {
				this.arrFrases = frasesInforme( this.auditoriaActual, apartat )
				this.alertaFrases = true
			},

			construirHelp: function (punt) {
				this.arrFrases = frasesHelp( punt )
				this.alertaHelp = true
			}



  	},


  	computed: {

			arrRacks: function() {
				// debugger;
				return this.$store.state.mAuditoria.auditories[this.$store.state.mAuditoria.indexArrAuditories].instalacionsComunicacions.sala.racks
			},



			// les 2 següents propietats computades son utilitzades per la funcio "consutirFrases"

			auditoriaActual: function() {
				return this.$store.state.mAuditoria.auditories[this.$store.state.mAuditoria.indexArrAuditories]
			},



  	}
}
</script>
