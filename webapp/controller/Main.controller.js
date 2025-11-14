sap.ui.define([
	"sap/ui/core/mvc/Controller",
	"transener/technicalLimitations/utils/FormatHelper",
	"transener/technicalLimitations/services/AlcanceServices",
	"transener/technicalLimitations/services/EmpresaServices",
	"transener/technicalLimitations/services/LimitacionesTecnicasServices",
	"transener/technicalLimitations/services/TiposServices",
	"sap/m/PDFViewer",
	"sap/ui/model/json/JSONModel",
	"sap/m/MessageBox",        
	"sap/m/Popover",
    "sap/m/FormattedText",
	 "sap/base/security/encodeXML",
	 "sap/m/MessageToast"


], function (Controller, FormatHelper, AlcanceServices, EmpresaServices, LimitacionesTecnicasServices, TiposServices, PDFViewer, JSONModel, MessageBox, Popover,
  FormattedText, encodeXML, MessageToast) {
	"use strict";
	//comentario local
	return Controller.extend("transener.technicalLimitations.controller.Main", {
		empresa: "",
		loadedEstaciones: [],
		serverFilters: [],
		onInit: function () {
			var cUrl = this.getBaseURL(); //migracion CF

			var url = cUrl + "/destinations/SAP_Gateway/sap/opu/odata/sap/Z_SCP_OPERACIONES_SRV/";
			var oModel = new sap.ui.model.odata.v2.ODataModel(url, {
				defaultOperationMode: "Client",
				useBatch: false
			});

			oModel.setSizeLimit(99999);

			this.getView().setModel(oModel);
			this.getView().setModel(oModel, "OperacionesModel");
			//this.getView().setModel(oModel, "MotivoModel");
			//this.getView().setModel(oModel, "PlazoModel");
			var oModel2 = new sap.ui.model.json.JSONModel({});
			this.getView().setModel(oModel2, "filterModel");
			var oModel3 = new sap.ui.model.json.JSONModel({
				Equipos: []
			});
			// this.getView().setModel(oModel3, "ReporteModel");
			this.getView().setModel(oModel3, "EquiposTabla");
			this.LoadEmpresa();
			this.loadAlcance();
			this.loadTiposModel();
			this.loadMotivoPlazoModel(); //creo la function que va a contener mi modelo

			this.loadFiltersMotivos();
			this.loadFiltersPlazos();

			this.dialogLoading = new sap.m.BusyDialog({
				title: "Espere por Favor",
				text: "Obteniendo Datos...."
			});

		},

		//INI migracion CF
		getBaseURL: function () { 
            var appId  = this.getOwnerComponent().getManifestEntry("/sap.app/id"); 

            var appPath = appId.replaceAll(".", "/"); 
            var appModulePath = jQuery.sap.getModulePath(appPath); 
             
            var jsonModel = sap.ui.getCore().getModel("appCurrentInfo"); 
            //checks if the model exists 
            if (!jsonModel) { 
                jsonModel = new sap.ui.model.json.JSONModel(); 
                jsonModel.setSizeLimit(9999); 
                jsonModel.appUrl = appModulePath; 
                sap.ui.getCore().setModel(jsonModel, "appCurrentInfo"); 
                //initilializing = appModulePath;  
                jsonModel.setData({}); 
            } 
            return appModulePath;
        }, 
		//FIN migracion CF

		loadFiltersMotivos: function () {
			let oMotivos = [{
				"key": "01",
				"text": "Afecta a la Seguridad"
			}, {
				"key": "02",
				"text": "Restricción Potencial"
			}, {
				"key": "03",
				"text": "Resta Flexibilidad a la Operación"
			}, {
				"key": "04",
				"text": "No Urgente"
			}, {
				"key": "05",
				"text": "Sin definir"
			}];
			let oModelMotivos = new sap.ui.model.json.JSONModel(oMotivos);
			this.getView().setModel(oModelMotivos, "MotivosFilter");

			// if (data == 1) return "Antes de 3 Meses";
			// if (data == 2) return "Entre 3 Meses y 1 Año";
			// if (data == 3) return "Entre 1 Año y 2 Años";
			// if (data == 4) return "Proxima Salida Prevista (Si Faltan mas de 2 Años)";
			// if (data == 5) return "Limitacion Tecnica Permanente";
			// if (data == 6) return "Sin Definir";
			// if (data == 0) return "";
		},

		loadFiltersPlazos: function () {
			let oPlazos = [{
				"key": "01",
				"text": "Antes de 3 Meses"
			}, {
				"key": "02",
				"text": "Entre 3 Meses y 1 Año"
			}, {
				"key": "03",
				"text": "Entre 1 Año y 2 Años"
			}, {
				"key": "04",
				"text": "Proxima Salida Prevista (Si Faltan mas de 2 Años)"
			}, {
				"key": "05",
				"text": "Limitacion Tecnica Permanente"
			}, {
				"key": "06",
				"text": "Sin Definir"
			}];
			let oModelPlazos = new sap.ui.model.json.JSONModel(oPlazos);
			this.getView().setModel(oModelPlazos, "PlazosFilter");
		},

		loadFiltersRegion: function () {
			let oRegion = [{
				"key": "NORTE",
				"text": "Norte"
			}, {
				"key": "SUR",
				"text": "Sur"
			}];
			if (this.society !== "300") {
				oRegion.push({
					"key": "METRO",
					"text": "Metro"
				});
			}
			let oModelRegion = new sap.ui.model.json.JSONModel(oRegion);
			this.getView().setModel(oModelRegion, "RegionFilter");
		},

		loadTiposModel: function () {
			TiposServices.LoadTipos(
				jQuery.proxy(this.onSuccessTipos, this),
				jQuery.proxy(this.onErrorTipos, this)
			);
		},
		onSuccessTipos: function (data) {
			var Tipos = data.results;
			var oModel = new sap.ui.model.json.JSONModel();
			oModel.setData({
				Tipos: Tipos
			});
			this.getView().setModel(oModel, "TiposModel");
		},

		loadMotivoPlazoModel: function (Empresa, filters, localFilters) {
			var that = this;
			LimitacionesTecnicasServices.LoadLimitacionesTecnicas(Empresa, filters,
				function (data) {
					//that.ver(data);
					that.createPlazosModel(data, that);
					that.createMotivosModel(data, that);
					that.createRegionModel(data, that);
					that.dialogLoading.close();

				},
				function (err) {
					that.dialogLoading.close();
				});
		},
		// convertImgToBase64: function (url) {
		// 	var canvas = document.createElement("canvas");
		// 	var ctx = canvas.getContext("2d");
		// 	var img = document.createElement("img");
		// 	img.src = url;
		// 	canvas.height = img.height;
		// 	canvas.width = img.width;
		// 	var dataURL = canvas.toDataURL("image/png")
		// 		//alert(dataURL);
		// 	canvas = null;
		// 	return dataURL;

		// },

		getDataUri: function (url, cb, oEvent) {
			var image = new Image();
			image.setAttribute("crossOrigin", "anonymous"); //getting images from external domain

			image.onload = function () {
				var canvas = document.createElement("canvas");
				canvas.width = this.naturalWidth;
				canvas.height = this.naturalHeight;

				var ctx = canvas.getContext("2d");
				ctx.fillStyle = "#fff";
				ctx.fillRect(0, 0, canvas.width, canvas.height);

				canvas.getContext("2d").drawImage(this, 0, 0);

				cb(canvas.toDataURL("image/png"), oEvent);
			};

			image.src = url;
		},

		fontStyle: function (doc) {
			doc.setFont("society");
			doc.setFontType("normal");
			doc.setFontSize(12);
		},
		fontStyleB: function (doc) {
			doc.setFont("society");
			doc.setFontType("bold");
			doc.setFontSize(12);
		},

		//pruebaPdf: function (sImage,oEvent) {
		pruebaPdf: function (oData) {
			console.log(oData);

			function drawHorizontalLine(doc, height) {
				//doc.setDrawColor(208, 208, 208);
				doc.setLineWidth(1);
				doc.line(20, height + 5, 580, height + 5);
			}

			//var oData = oEvent.getSource().getModel("LimitacionesModel").getData();

			if (window.define) {
				var temp = define.amd;
				define.amd = false;
			}
			jQuery.sap.registerModulePath("index", "https://unpkg.com/jspdf@1.5.3/dist/");
			jQuery.sap.require({
				modName: "index.jspdf",
				type: "debug"
			});
			if (window.define) define.amd = temp;
			/*jQuery.sap.registerModulePath("index", "https://unpkg.com/jspdf-autotable@3.0.4/dist/");
			jQuery.sap.require({
			    modName: "index.jspdf",
				type: "min"
			});*/
			//595 × 842(a4)
			var doc = new jsPDF("p", "pt", [595, 1600], true);
			this.fontStyle(doc);
			//var doc = new jsPDF();
			doc.margins = {
				top: 40,
				bottom: 60,
				left: 10,
				width: 580
			};
			// var doc = new jsPDF({
			// 	format:[4,2]
			// });
			if (this.imageUrl) {
				doc.addImage(this.imageUrl, "PNG", 350, 10, 250, 45);
			}
			//AGREGANADO SOCIEDAD
			/*doc.setFontType("bold");
			doc.text(30, 45, 'Empresa:');
			doc.setFontType("normal");
			doc.text(90, 45, oData["Sociedad"]);*/
			var height = 85;

			drawHorizontalLine(doc, height);
			doc.setFont("times");
			doc.setFontType("bold");
			doc.setFontSize(14);

			var heightCancel = height + 5;

			height += 20;

			doc.text(100, height, "REGISTRO DE LIMITACIÓN TÉCNICA N°");
			doc.setFontType("normal");
			doc.text(100 + 300, height, oData["Idlimitacion"]);
			drawHorizontalLine(doc, height);
			//var aImage = "http://www.transener.com.ar/wp-content/uploads/2018/06/Transener-logo-1.png";
			//var finImg = this.getDataUri(aImage);
			//doc.addImage(aImage, "png", 15, 40, 180, 160);
			//var finImg=this.convertImgToBase64();
			//doc.addImage(sImage, "png", 15, 40, 180, 160);

			//AGREGADO
			//SENTENCIA LICENCIA

			this.fontStyleB(doc);
			height += 20;
			doc.text(25, height, "Tipo limitación técnica");
			this.fontStyle(doc);
			doc.text(200, height, "Seguridad");
			doc.text(300, height, "Operativa");
			doc.text(400, height, "Ambas");

			var b = 0;
			var w = 255;

			doc.rect(264, height - 10, 10, 10);
			doc.rect(364, height - 10, 10, 10);
			doc.rect(449, height - 10, 10, 10);

			if (oData.Tipolimitacion == "SEG") {
				doc.text(265, height, "X");
			} else if (oData["Tipolimitacion"] == "OPE") {
				doc.text(365, height, "X");
			} else if (oData["Tipolimitacion"] == "COM") {
				doc.text(450, height, "X");
			}
			drawHorizontalLine(doc, height);

			this.fontStyleB(doc);
			height = height + 25;
			//doc.text(25, 65, oData["Tipolimitacion"]);
			doc.text(25, height, "Alcance de la limitacion técnica");
			this.fontStyle(doc);
			doc.text(300, height, "Individual");
			doc.text(400, height, "Global");

			doc.rect(364, height - 10, 10, 10);
			doc.rect(449, height - 10, 10, 10);
			if (oData["Alcance"] == "01") {
				doc.text(365, height, "X");
			} else if (oData["Alcance"] == "02") {
				doc.text(450, height, "X");
			}

			doc.setLineWidth(1);
			doc.line(20, heightCancel, 20, height + 5);
			doc.line(580, heightCancel, 580, height + 5);
			drawHorizontalLine(doc, height);

			//drawHorizontalLine(doc, height);

			height = height + 20;
			this.fontStyleB(doc);
			doc.text(25, height, "Estacion");
			doc.text(200, height, oData["Estacion"]);
			//drawHorizontalLine(doc, height);

			//doc.text(25, 105, oData["Estacion"]);
			height = height + 15;
			this.fontStyleB(doc);
			doc.text(25, height, "Equipo / U.M.");
			//drawHorizontalLine(doc, height);
			this.fontStyle(doc);
			//doc.text(25, 145, oData["Equipoad"]);
			doc.text(200, height, oData["Equipo"]);

			height = height + 15;
			this.fontStyleB(doc);
			doc.text(25, height, "Equipos Adicionales");
			//drawHorizontalLine(doc, height);
			this.fontStyle(doc);
			doc.text(200, height, oData["Equipoad"]);

			height = height + 15;

			this.fontStyleB(doc);
			doc.text(25, height, "Fecha de Inicio de la Limitación Técnica:");
			//drawHorizontalLine(doc, height);
			this.fontStyle(doc);
			//doc.text(25, 265, this.formatDate(oData["Fechainicio"]));
			doc.text(300, height, this.formatDate(oData["Fechainicio"]));

			height = height + 15;
			this.fontStyleB(doc);
			doc.text(25, height, "Fecha Prevista Fin:");
			/*this.fontStyleB(doc);
			doc.text(25, height, "Equipo adicional:");
			doc.text(25, height, "Equipo adicional:");*/

			//drawHorizontalLine(doc, height);
			this.fontStyle(doc);
			//doc.text(25, 305, this.formatDate(oData["Fecharfin"]));
			doc.text(300, height, this.formatDate(oData["Fechapfin"]));
			//Eze cambio
			drawHorizontalLine(doc, height + 40);
			heightCancel = height + 5;
			
			//Modificación Doc Limitación Técnica
			height = height + 15;
			this.fontStyleB(doc);
			doc.text(25, height, "Motivo: ");
			this.fontStyle(doc);
			doc.text(300, height, oData["DescMotivo"]);
			
			height = height + 15;
			this.fontStyleB(doc);
			doc.text(25, height, "Plazo: ");
			this.fontStyle(doc);
			doc.text(300, height, oData["DescPlazo"]);
			
			

			/*height = height + 20; Eze cambio*/
			height = height + 30;
			this.fontStyleB(doc);
			
			
			

			doc.text(25, height, "DESCRIPCIÓN DE LA LIMITACIÓN TÉCNICA:");
			drawHorizontalLine(doc, height);
			this.fontStyle(doc);
			height = height + 30;
			//debugger;
			doc.text(25, height, oData["Descripcion"], {
				maxWidth: "560"
			});
			var dimensions = doc.getTextDimensions(oData["Descripcion"]);

			height = height + Math.ceil(dimensions.w / 560) * (dimensions.h + 5) + 20;

			drawHorizontalLine(doc, height - 20);

			this.fontStyleB(doc);
			doc.text(25, height, "CAUSA DE LA LIMITACIÓN TÉCNICA:");
			drawHorizontalLine(doc, height);
			this.fontStyle(doc);
			height = height + 20;
			doc.text(25, height, oData["Causa"], {
				maxWidth: "560"
			});
			dimensions = doc.getTextDimensions(oData["Causa"]);

			height = height + Math.ceil(dimensions.w / 560) * (dimensions.h + 3);

			doc.setLineWidth(1);
			doc.line(20, heightCancel + 40, 20, height);
			doc.line(580, heightCancel + 40, 580, height);
			drawHorizontalLine(doc, height - 5);
			//Cambio

			height = height + 25;
			dimensions = doc.getTextDimensions(oData.Infnombre || "");
			var total = 180;
			var leftMargin = (total - dimensions.w) / 2;
			//doc.text(-20 + leftMargin, height+40, oData.Infnombre || "");
			doc.text(40 + leftMargin, height + 40, oData.Infnombre || "");

			doc.setDrawColor(150, 150, 150);
			doc.rect(30, height + 25, 200, 50);
			doc.line(40, height + 50, 220, height + 50);
			doc.setDrawColor(0, 0, 0);

			//doc.text(380, height + 40, "Declaro la Limitación Técnica");
			doc.text(100, height + 65, "Informó");
			//Cambio

			height = height + 25;
			dimensions = doc.getTextDimensions(oData.Regnombre || "");
			var total = 180;
			var leftMargin = (total - dimensions.w) / 2;
			doc.text(360 + leftMargin, height + 15, oData.Regnombre || "");

			doc.setDrawColor(150, 150, 150);
			doc.rect(350, height, 200, 50);
			doc.line(360, height + 25, 540, height + 25);
			doc.setDrawColor(0, 0, 0);

			//doc.text(380, height + 40, "Declaro la Limitación Técnica");
			doc.text(420, height + 40, "Registró");

			height = height + 75;
			drawHorizontalLine(doc, height - 5);
			heightCancel = height;

			height = height + 25;
			this.fontStyleB(doc);
			doc.text(25, height, "CANCELACIÓN DE LA LIMITACIÓN TÉCNICA:");
			drawHorizontalLine(doc, height);
			this.fontStyleB(doc);
			height = height + 20;
			doc.text(25, height, "Fecha Real Fin:");
			this.fontStyle(doc);
			doc.text(200, height, this.formatDate(oData["Fecharfin"]));

			drawHorizontalLine(doc, height);

			height = height + 25;

			this.fontStyleB(doc);
			doc.text(25, height, "Tipo de Solución");
			drawHorizontalLine(doc, height);

			this.fontStyle(doc);
			doc.text(300, height, "Definitiva");
			doc.text(400, height, "Provisoria");

			doc.rect(364, height - 10, 10, 10);
			doc.rect(469, height - 10, 10, 10);
			if (oData["Tiposolucion"] == "1") {
				doc.text(365, height, "X");
			} else if (oData["Tiposolucion"] == "2") {
				doc.text(470, height, "X");
			}

			height = height + 25;

			this.fontStyleB(doc);
			doc.text(25, height, "BREVE DESCRIPCIÓN DE LA SOLUCIÓN:");
			drawHorizontalLine(doc, height);

			height = height + 25;
			this.fontStyle(doc);
			doc.text(25, height, oData["Resumensolucion"], {
				maxWidth: "560"
			});

			dimensions = doc.getTextDimensions(oData["Resumensolucion"]);

			height = height + Math.ceil(dimensions.w / 560) * (dimensions.h + 3);

			doc.setLineWidth(1);
			doc.line(20, heightCancel, 20, height);
			doc.line(580, heightCancel, 580, height);
			drawHorizontalLine(doc, height - 5);

			height = height + 25;
			dimensions = doc.getTextDimensions(oData.CanJefNombre || "");
			leftMargin = (total - dimensions.w) / 2;
			doc.text(360 + leftMargin, height + 15, oData.CanJefNombre || "");

			dimensions = doc.getTextDimensions(oData.CanSupNombre || "");
			leftMargin = (total - dimensions.w) / 2;
			doc.text(40 + leftMargin, height + 15, oData.CanSupNombre || "");

			doc.setDrawColor(150, 150, 150);
			doc.rect(350, height, 200, 50);
			doc.line(360, height + 25, 540, height + 25);
			doc.setDrawColor(0, 0, 0);

			//doc.text(380, height + 40, "Cancelo la Limitación Técnica");
			doc.text(420, height + 40, "Registró");

			doc.setDrawColor(150, 150, 150);
			doc.rect(30, height, 200, 50);
			doc.line(40, height + 25, 220, height + 25);
			doc.setDrawColor(0, 0, 0);

			doc.text(100, height + 40, "Informó");

			//var vardoc = doc.output("dataurlnewwindow");
			//window.print(vardoc);
			//var  vardoc=doc.output("datauristring");	

			//window.open(vardoc);

			//window.open(vardoc);
			//doc.addpage();

			doc.save(oData["Idlimitacion"] + ".pdf");
			var pdfData = doc.output("dataurlstring");

			// Abrir el PDF en una nueva pestaña
			var win = window.open();
			win.document.write('<iframe src="' + pdfData + '" style="width:100%; height:100%;" frameborder="0"></iframe>');

		},
		crearPdf: function (oEvent) {
			var sUrl = "http://www.transener.com.ar/wp-content/uploads/2018/06/Transener-logo-1.png"
				//this.getDataUri(sUrl, $.proxy(this.pruebaPdf, this), oEvent);

		},
		createRegionModel: function (data, that) {
			var oMotivoRegion = data.results;
			var RegionModels = [];

			for (var i = 0; i < oMotivoRegion.length; i++) {
				var oRegion = oMotivoRegion[i];
				if (oRegion["Region"]) { //en realidad tambien hay datos vacios
					//var oRegionKey = that.formatRegion(oRegion["Region"]);
					RegionModels.push({
						key: oRegion["Region"],
						text: oRegion["Region"]
					});

					var resultRegion = that.eliminarObjetosDuplicados(RegionModels, "text");
					resultRegion.sort(function (a, b) {
						return (a.text - b.text);
					});
					var oModel = new sap.ui.model.json.JSONModel();
					oModel.setData({
						RegionModel: resultRegion
					});
					that.getView().setModel(oModel, "RegionModel");
				}
			}

		},
		formatRegion: function (data) {
			if (data == "Transener - Reg Sur") {
				return 1;
			}
			if (data == "Transener - Reg Norte") {
				return 2;
			}
			if (data == "Transener - Reg Metropolitana") {
				return 3;
			}

		},

		createPlazosModel: function (data, that) {
			var oMotivoPlazo = data.results;
			var PlazoModels = [];

			for (var i = 0; i < oMotivoPlazo.length; i++) {
				var oPlazo = oMotivoPlazo[i];
				if (oPlazo["Plazo"] && oPlazo["Plazo"] !== "0") { //en realidad tambien hay datos vacios
					var oPlazoText = that.formatPlazo(oPlazo["Plazo"]);
					PlazoModels.push({
						key: oPlazo["Plazo"],
						text: oPlazoText
					});

					var resultPlazo = that.eliminarObjetosDuplicados(PlazoModels, "key");
					resultPlazo.sort(function (a, b) {
						return (a.key - b.key);
					});
					var oModel = new sap.ui.model.json.JSONModel();
					oModel.setData({
						PlazoModel: resultPlazo
					});
					that.getView().setModel(oModel, "PlazoModel");
				}
			}

		},
		formatPlazo: function (data) {
			if (data == 1) return "Antes de 3 Meses";
			if (data == 2) return "Entre 3 Meses y 1 Año";
			if (data == 3) return "Entre 1 Año y 2 Años";
			if (data == 4) return "Proxima Salida Prevista (Si Faltan mas de 2 Años)";
			if (data == 5) return "Limitacion Tecnica Permanente";
			if (data == 6) return "Sin Definir";
			if (data == 0) return "";

			if (data === "01") return "Antes de 3 Meses"; //en QA es probable que sean estos valores
			if (data === "02") return "Entre 3 Meses y 1 Año"; //en QA es probable que sean estos valores
			if (data === "03") return "Entre 1 Año y 2 Años"; //en QA es probable que sean estos valores
			if (data === "04") return "Proxima Salida Prevista (Si Faltan mas de 2 Años)"; //en QA es probable que sean estos valores
			if (data === "05") return "Limitacion Tecnica Permanente"; //en QA es probable que sean estos valores
			if (data === "06") return "Sin Definir"; //en QA es probable que sean estos valores
			if (data === "0") return ""; //en QA es probable que sean estos valores
			return "";
		},

		createMotivosModel: function (data, that) {
			var oMotivoReportes = data.results;
			var MotivoModels = [];
			for (var i = 0; i < oMotivoReportes.length; i++) {
				var oMotivo = oMotivoReportes[i];
				if (oMotivo["Motivo"]) { //en realidad tambien hay datos vacios
					var oMotivoText = that.formatMotivo(oMotivo["Motivo"]);
					MotivoModels.push({
						key: oMotivo["Motivo"],
						//text: oMotivo["Motivo"]
						text: oMotivoText
					});
					var resultMotivo = that.eliminarObjetosDuplicados(MotivoModels, "key");
					resultMotivo.sort(function (a, b) {
						return (a.key - b.key);
					});
					var oModel = new sap.ui.model.json.JSONModel();
					oModel.setData({
						MotivoModel: resultMotivo
					});
					that.getView().setModel(oModel, "MotivoModel");

				}

			}

		},
		formatMotivo: function (data) {
			if (data == 1) return "Afecta a la Seguridad";
			if (data == 2) return "Resticcion Potencial";
			if (data == 3) return "Resta Flex. a la Op.";
			if (data == 4) return "No Urgente";
			if (data == 5) return "Sin Definir";

			if (data === "01") return "Afecta a la Seguridad"; // en QA es probable que tenga estos codigos
			if (data === "02") return "Resticcion Potencial"; // en QA es probable que tenga estos codigos
			if (data === "03") return "Resta Flex. a la Op."; // en QA es probable que tenga estos codigos
			if (data === "04") return "No Urgente"; // en QA es probable que tenga estos codigos
			if (data === "05") return "Sin Definir"; // en QA es probable que tenga estos codigos
			return "";
		},

		getImageUrl: function () {
			//transener/technicalLimitations/utils/FormatHelper
			//sap.ui.require(["transener/technicalLimitations/images/transener.png", 'sap/ui/core/UIComponent'], function (JSONModel, UIComponent) {});

			var that = this;
			var xhr = new XMLHttpRequest();
			//test webide images/transener.png
			if (that.society === "100") {
				xhr.open("GET", "/sap/fiori/transeneroperacionestechnicall/images/transener.png", true);
				//xhr.open("GET", "./webapp/images/transener.png", true);
			} else {
				xhr.open("GET", "/sap/fiori/transeneroperacionestechnicall/images/TRANSBA.png", true);
				//xhr.open("GET", "./webapp/images/transener.png", true);
			}

			xhr.responseType = "blob";
			xhr.onload = function (e) {
				//console.log(this.response);
				if (e.srcElement.status >= 400) {
					that.imageUrl = false;
					return;
				}
				var reader = new FileReader();
				reader.onload = function (event) {
					var res = event.target.result;
					that.imageUrl = res;
				};
				var file = this.response;
				reader.readAsDataURL(file);
			};
			xhr.send();
		},

		eliminarObjetosDuplicados: function (arr, prop) {
			var nuevoArray = [];
			var lookup = {};

			for (var i in arr) {
				lookup[arr[i][prop]] = arr[i];

			}

			for (i in lookup) {
				nuevoArray.push(lookup[i]);
			}
			return nuevoArray;
		},

		onErrorTipos: function () {},

		loadAlcance: function () {
			var that = this;
			AlcanceServices.LoadAlcance(
				function (data) {
					var AlcancesModel = data.results;
					var oModel = new sap.ui.model.json.JSONModel();
					oModel.setData({
						AlcancesModel: AlcancesModel
					});
					that.getView().setModel(oModel, "AlcancesModel");
				}
			);
		},
		loadEstaciones: function (empresa) {
			var that = this;
			this.getView().getModel().read("/EstacionesSet", {
				filters: [
					new sap.ui.model.Filter({
						path: "Empresa",
						value1: empresa,
						operator: sap.ui.model.FilterOperator.EQ
					})
				],
				success: function (data) {
					var model = new sap.ui.model.json.JSONModel({
						Estaciones: data.results
					});
					model.setSizeLimit(10000);
					that.getView().setModel(model, "Estaciones");
				}
			});
		},
		onEstacionSelected: function (evt) {
			var that = this;
			var estacion = evt.getSource().getSelectedKey();
			if (!estacion) {
				return;
			}
			this.getView().getModel().read("/EquiposSet", {
				filters: [
					new sap.ui.model.Filter({
						path: "Estacion",
						value1: estacion,
						operator: sap.ui.model.FilterOperator.EQ
					})
				],
				success: function (data) {
					var oModel = new sap.ui.model.json.JSONModel({
						Equipos: data.results
					});
					that.getView().setModel(oModel, "Equipos");
				}
			});
		},
		onSearch: function (evt) {
			var filters = evt.getParameters().bindingParams.filters;
			var values = this.getView().getModel("filterModel").getData();
			if (values.Estacion) {
				filters.push(new sap.ui.model.Filter({
					path: "Estacion",
					operator: sap.ui.model.FilterOperator.EQ,
					value1: values.Estacion
				}));
			}
			if (values.Equipo) {
				filters.push(new sap.ui.model.Filter({
					path: "Equipo",
					operator: sap.ui.model.FilterOperator.EQ,
					value1: values.Equipo
				}));
			}
		},

		formatDateTime: function (dateString) {
			if (!dateString) return "";
			var date = new Date(dateString);
			return FormatHelper.formatDateTime(date);
		},

		formatDate: function (dateString) {
			if (!dateString) return "";
			var date = new Date(dateString);
			var date = new Date(date.getTime() + 3 * 60 * 60 * 1000);
			return FormatHelper.formatDate(date);
		},

		sum3Date: function (oDate) {
			if (!oDate || !oDate.getTime) return oDate;
			return new Date(oDate.getTime() + 3 * 60 * 60 * 1000);
		},

		formatTipoSolucion: function (code) {
			if (code) {
				if (code == 1) return "Definitivas";
				if (code == 2) return "Provisorias";
			}
			return "";
		},

			
			sanitizeForCsv: function (s) {
			return String(s || "")
				.replace(/\u0000/g, "")        // null char invisibles
				.replace(/\u00A0/g, " ")       // nbsp → espacio
				.replace(/\r\n|\r|\n/g, " ")   // elimina saltos de línea (evita romper filas)
				.replace(/"/g, "''")           // comillas → doble simple (evita cerrar el campo)
				.replace(/;/g, ",");           // separador ; dentro del texto → coma
			},


			formatEquipo: function (code, arr) {
				if (!arr) return code;
				for (var i = 0; i < arr.length; i++) {
					if (code === arr[i].CodigoEquipo) {
						//what? do they want the DescEquipo maybe?
						return arr[i].CodigoEquipo;
					}
				}
				return code;
			},

			loadEquiposEstacion: function (codigoEstacion) {
				var that = this;
				this.getView().getModel().read("/EquiposSet", {
					filters: [
						new sap.ui.model.Filter({
							path: "Estacion",
							value1: codigoEstacion,
							operator: sap.ui.model.FilterOperator.EQ
						})
					],
					success: function (data) {
						var model = that.getView().getModel("EquiposTabla");
						var arr = model.getData().Equipos;
						var newArr = arr.concat(data.results);
						model.setProperty("/Equipos", newArr);
					}
				});
			},

		
		_getDetailPopover: function () {
  if (!this._pop) {
    this._pop = new sap.m.Popover({
      placement: sap.m.PlacementType.Bottom,
      showHeader: true,
      contentWidth: "36rem",
      content: [ new sap.m.FormattedText({ htmlText: "" }) ]
    });
  }
  return this._pop;
},

	



		formatEstacion: function (code, arr) {
			if (!arr) return code;
			for (var i = 0; i < arr.length; i++) {
				if (code === arr[i].Codigo) {
					if (!this.loadedEstaciones.includes(arr[i].Estacion)) {
						this.loadedEstaciones.push(arr[i].Estacion);
						this.loadEquiposEstacion(arr[i].Estacion);
					}
					return arr[i].Codigo;
				}
			}
			return code;
		},
		formatAlcance: function (code, arr) {
			if (!arr) return code;
			for (var i = 0; i < arr.length; i++) {
				if (code === arr[i].Tipo) {
					return arr[i].Descripcion;
				}
			}
			return code;
		},

		formatAlcance2: function (data) {
			if (data === '1') return "Individual" // en dev parecen ser estos values
			if (data === '2') return "Global" // en dev parecen ser estos values
			if (data === '01') return "Individual" // en QA parecen ser estos values
			if (data === '02') return "Global" // en QA parecen ser estos values
			return data
		},

		LoadEmpresa: function () {
			EmpresaServices.LoadEmpresa(
				jQuery.proxy(this.onSuccessEmpresa, this),
				jQuery.proxy(this.onErrorEmpresa, this)
			);
		},
		onSuccessEmpresa: function (data) {
			var EmpresaModel = data.results;
			var oModel = new sap.ui.model.json.JSONModel();
			oModel.setData({
				EmpresaModel: EmpresaModel
			});
			this.getView().setModel(oModel, "EmpresaModel");
			var Empresa = EmpresaModel[0].Empresa;
			var Descripcion = EmpresaModel[0].Descripcion;
			//var Centro = EmpresaModel[0].Centro;
			if (Empresa === "999") {
				this.InitSociety();
			} else {
				this.empresa = Descripcion;
				this.society = Empresa;
				this.loadLimitacionesTecnicas(Descripcion);
				/*this.getView().getModel("LimitacionesModel").getData().society = Descripcion;
				this.getView().getModel("LimitacionesModel").updateBindings(true);*/
				this.loadEstaciones(Empresa);
				this.getImageUrl();

			}
			//Ticket 428
			this.loadFiltersRegion();
		},
		InitSociety: function () {
			this.dialogSociety = new sap.m.Dialog({
				type: sap.m.DialogType.Message,
				title: "Selección de Empresa",
				escapeHandler: function (oPromise) {
					oPromise.reject();
				},
				content: [
					new sap.m.VBox({
						items: [
							new sap.m.Label({
								text: "Debe seleccionar la empresa:"
							}),
							new sap.m.Select({
								selectedKey: "{Society>/Code}",
								items: [
									new sap.ui.core.Item({
										key: "",
										text: "Elija Uno"
									}),
									new sap.ui.core.Item({
										key: "100",
										text: "TRANSENER S.A."
									}),
									new sap.ui.core.Item({
										key: "300",
										text: "TRANSBA S.A."
									})
								]
							})
						]
					})

				],
				buttons: [
					new sap.m.Button({
						icon: "sap-icon://save",
						type: sap.m.ButtonType.Emphasized,
						text: "Guardar",
						press: [this.onSelectedSociety, this]
					})
				]
			});
			var oModel = new sap.ui.model.json.JSONModel();
			this.dialogSociety.setModel(oModel, "Society");
			this.dialogSociety.open();
		},
		onSelectedSociety: function () {
			var society = this.dialogSociety.getModel("Society").getData().Code;
			if (society !== "" && typeof society !== "undefined") {
				var desc = society == 100 ? "TRANSENER" : "TRANSBA";
				this.empresa = desc;
				this.society = society;
				this.loadLimitacionesTecnicas(desc);
				/*this.getView().getModel("LimitacionesModel").getData().society = Descripcion;
				this.getView().getModel("LimitacionesModel").updateBindings(true);*/
				this.loadEstaciones(society);
				this.dialogSociety.close();
				this.getImageUrl();
			} else {
				//TODO error check
			}
			//Ticket 428
			this.loadFiltersRegion();
		},

		onErrorEmpresa: function () {},

		loadLimitacionesTecnicas: function (Empresa, filters, localFilters) {
			var that = this;

			function sortReportes(a, b) {
				var aNumber = a.Idlimitacion.match(/\d+/)[0];
				var bNumber = b.Idlimitacion.match(/\d+/)[0];
				return bNumber - aNumber;

				//ANTES LO QUERIAN POR SU NUMERO DE NOVEDAD
				/*if (a.Idlimitacion > b.Idlimitacion)
					return -1;
				if (a.Idlimitacion < b.Idlimitacion)
					return 1;
				return 0;*/

				//Antes de pedir cambios
				// if (a.Fechainicio > b.Fechainicio)
				// 	return 1;
				// if (a.Fechainicio < b.Fechainicio)
				// 	return -1;
				// return 0;
				//if(a.Idlimitacion - b.Idlimitacion)

			}
			LimitacionesTecnicasServices.LoadLimitacionesTecnicas(Empresa, filters, function (data) {

				var Reportes = data.results;
				// for (var i = 0; Reportes.length; i++) {
				//               Reportes[i].sort(function (a, b) {
				// 		return (a.Idlimitacion - b.Idlimitacion);
				// 	});
				// }
				var ee = Reportes.sort(sortReportes);
				//var ee =Reportes.sort((a.Idlimitacion, b.Idlimitacion) => b.Idlimitacion - a.Idlimitacion);
				//Reportes.sorter = [new sap.ui.model.Sorter("Idlimitacion")];
				var oModel3 = new sap.ui.model.json.JSONModel({
					Reportes: ee
				});
				oModel3.setSizeLimit(9999);
				that.getView().setModel(oModel3, "ReporteModel");
				that.byId("tablaIS").getAggregation("_table").getBinding("items").filter(localFilters || []);
				that.dialogLoading.close();
			}, function (err) {
				that.dialogLoading.close();
			});
		},
		//loadMotivo

		onFilter: function () {
			this._commitDatePickers();
			this.dialogLoading.open();
			var filters = [];
			var localFilters = []; //only for rare things, like contains
			var filterData = this.getView().getModel("filterModel").getData();

			if (filterData.Estacion) {
				filters.push(new sap.ui.model.Filter("Estacion", sap.ui.model.FilterOperator.EQ, filterData.Estacion));
			}

			if (filterData.Equipo) {
				filters.push(new sap.ui.model.Filter("Equipo", sap.ui.model.FilterOperator.EQ, filterData.Equipo));
			}

			// filterData.FechainicioFrom = dateRange.getDateValue();
			// filterData.FechainicioTo = dateRange.getSecondDateValue();

			// new sap.ui.model.Filter({

			// 	path: "DocumentDate",

			// 	operator: sap.ui.model.FilterOperator.BT,

			// 	value1: filterData.FechainicioFrom

			// 		value2: filterData.FechainicioTo
			// }));

			if (filterData.FechainicioFrom && filterData.FechainicioTo) {
				filters.push(new sap.ui.model.Filter("Fechainicio", sap.ui.model.FilterOperator.BT, filterData.FechainicioFrom, filterData.FechainicioTo));
			} else {
				if (filterData.FechainicioFrom) {
					filters.push(new sap.ui.model.Filter("Fechainicio", sap.ui.model.FilterOperator.GE, filterData.FechainicioFrom));
				}
				if (filterData.FechainicioTo) {
					filters.push(new sap.ui.model.Filter("Fechainicio", sap.ui.model.FilterOperator.LE, filterData.FechainicioTo));
				}
			}
			if (filterData.FechapfinFrom && filterData.FechapfinTo) {
				filters.push(new sap.ui.model.Filter("Fechapfin", sap.ui.model.FilterOperator.BT, filterData.FechapfinFrom, filterData.FechapfinTo));
			} else {
				if (filterData.FechapfinFrom) {
					filters.push(new sap.ui.model.Filter("Fechapfin", sap.ui.model.FilterOperator.GE, filterData.FechapfinFrom));
				}
				if (filterData.FechapfinTo) {
					filters.push(new sap.ui.model.Filter("Fechapfin", sap.ui.model.FilterOperator.LE, filterData.FechapfinTo));
				}
			}
			if (filterData.FecharfinFrom && filterData.FecharfinTo) {
				filters.push(new sap.ui.model.Filter("Fecharfin", sap.ui.model.FilterOperator.BT, filterData.FecharfinFrom, filterData.FecharfinTo));
			} else {
				if (filterData.FecharfinFrom) {
					filters.push(new sap.ui.model.Filter("Fecharfin", sap.ui.model.FilterOperator.GE, filterData.FecharfinFrom));
				}
				if (filterData.FecharfinTo) {
					filters.push(new sap.ui.model.Filter("Fecharfin", sap.ui.model.FilterOperator.LE, filterData.FecharfinTo));
				}
			}

			if (filterData.Vigente) {
				localFilters.push(new sap.ui.model.Filter("Fecharfin", function (value) {
					return !value;
				}));
				/*localFilters.push(new sap.ui.model.Filter({
					filters: [
						new sap.ui.model.Filter("Licencia", sap.ui.model.FilterOperator.EQ, "0000000000"),
						new sap.ui.model.Filter("Tiposolucion", sap.ui.model.FilterOperator.EQ, "")
					],
					and: false
				}));*/
			} else {
				if (filterData.Tiposolucion) {
					localFilters.push(new sap.ui.model.Filter("Tiposolucion", sap.ui.model.FilterOperator.Contains, filterData.Tiposolucion));
				}

				if (filterData.Licencia) {
					localFilters.push(new sap.ui.model.Filter("Licencia", sap.ui.model.FilterOperator.Contains, filterData.Licencia));
				}

			}

			if (filterData.Cerrada) {
				filters.push(new sap.ui.model.Filter("Fecharfin", sap.ui.model.FilterOperator.LE, new Date()));
				localFilters.push(new sap.ui.model.Filter("Fecharfin", function (value) {
					return !!value;
				}));
			} else {
				if (filterData.Fecharfin) {
					filters.push(new sap.ui.model.Filter("Fecharfin", sap.ui.model.FilterOperator.EQ, filterData.Fecharfin));
				}

			}

			if (filterData.Tipolimitacion) {
				filters.push(new sap.ui.model.Filter("Tipolimitacion", sap.ui.model.FilterOperator.EQ, filterData.Tipolimitacion));
			}

			if (filterData.Orden) {
				localFilters.push(new sap.ui.model.Filter("Orden", sap.ui.model.FilterOperator.Contains, filterData.Orden));
			}

			if (filterData.Idlimitacion) {
				localFilters.push(new sap.ui.model.Filter("Idlimitacion", sap.ui.model.FilterOperator.Contains, filterData.Idlimitacion));
			}

			if (filterData.Alcance) {
				filters.push(new sap.ui.model.Filter("Alcance", sap.ui.model.FilterOperator.EQ, filterData.Alcance));
			}
			if (filterData.Motivo) {
				filters.push(new sap.ui.model.Filter("Motivo", sap.ui.model.FilterOperator.EQ, filterData.Motivo));
			}
			if (filterData.Plazo) {
				filters.push(new sap.ui.model.Filter("Plazo", sap.ui.model.FilterOperator.EQ, filterData.Plazo));
			}
			if (filterData.Region) {
				localFilters.push(new sap.ui.model.Filter("Region", sap.ui.model.FilterOperator.EQ, filterData.Region));
			}

			this.serverFilters = filters;
			this.localFilters = localFilters;

			this.loadLimitacionesTecnicas(this.empresa, filters, localFilters);
			// this.dialogLoading.close();
		},

		_commitDatePickers: function () {
			// Busca todos los DatePicker en la view
			var aPickers = this.getView().findAggregatedObjects(true, function (o) {
				return o instanceof sap.m.DatePicker;
			});

			aPickers.forEach(function (dp) {
				// Toma lo que está escrito (aunque no haya perdido foco) y lo parsea
				var d = dp.getDateValue(); // parsea el string actual según el formato/locale
				if (d && isFinite(d)) {
				dp.setDateValue(d);   // esto dispara el two-way binding y “normaliza” el valor
				} else {
				// si lo escrito no es válido, lo limpiamos para no romper el filtro
				dp.setValue("");
				dp.setDateValue(null);
				}
			});

			// Opcional: aplica el render por las dudas
			sap.ui.getCore().applyChanges();
			},

		onClear: function () {
			this.getView().getModel("filterModel").setData({});
		},

		exportToCSV: function () {
		this.byId("tablaIS").exportOdataToCSV({
			headers: ["ID limitación", "Tipo limitación", "Alcance", "Estación", "Equipo", "Fecha inicio", "Fecha fin", "Descripción",
		 			"Causa", "Informante", "Registrante", "Orden", "Licencia", "Fecha real fin", "Tipo solución", "Resumen solución", "Motivo",
		 			"Plazo", "Equipo Ad", "Informante cancelación", "Registrante cancelación"],
			properties: [
			"Idlimitacion",
			"Tipolimitacion",
			{ path: "Alcance",   formatter: this.formatAlcance2, extraParams: [ this.getView().getModel("AlcancesModel").getData().AlcancesModel ] },
			{ path: "Estacion",  formatter: jQuery.proxy(this.formatEstacion, this), extraParams: [ this.getView().getModel("Estaciones").getData().Estaciones ] },
			{ path: "Equipo",    formatter: jQuery.proxy(this.formatEquipo,   this), extraParams: [ this.getView().getModel("EquiposTabla").getData().Equipos ] },
			{ path: "Fechainicio", formatter: this.formatDate },
			{ path: "Fechapfin",   formatter: this.formatDate },

			// --- CAMBIOS: aplicar sanitize en campos largos ---
			{ path: "Descripcion",      formatter: this.sanitizeForCsv },
			{ path: "Causa",            formatter: this.sanitizeForCsv },

			// Estos suelen venir “limpios”, pero por las dudas:
			{ path: "Infnombre",        formatter: this.sanitizeForCsv },
			{ path: "Regnombre",        formatter: this.sanitizeForCsv },

			"Orden",
			"Licencia",
			{ path: "Fecharfin",        formatter: this.formatDate },
			{ path: "Tiposolucion",     formatter: this.formatTipoSolucion },

			{ path: "Resumensolucion",  formatter: this.sanitizeForCsv },

			{ path: "Motivo",           formatter: this.formatMotivo, extraParams: [ this.getView().getModel("ReporteModel").getData().Reporte ] },
			{ path: "Plazo",            formatter: this.formatPlazo,  extraParams: [ this.getView().getModel("ReporteModel").getData().Reporte ] },

			{ path: "Equipoad",         formatter: this.sanitizeForCsv },
			{ path: "CanSupNombre",     formatter: this.sanitizeForCsv },
			{ path: "CanJefNombre",     formatter: this.sanitizeForCsv }
			],
			fileName: "ReportesLimitaciones.xls",
			serverFilters: this.serverFilters.concat([ new sap.ui.model.Filter("Empresa", sap.ui.model.FilterOperator.EQ, this.empresa) ]),
			clientFilters: this.localFilters
		});
		},


		// exportToCSV: function () {
		// 	//TODO terminar esto
		// 	this.byId("tablaIS").exportOdataToCSV({

		// 		// headers: ["LT_Nro", "Fecha_inicio", "Fecha_fin", "Estacion", "Equipo", "Equipoad", "Orden", "Licencia", "Tipo_solucion",
		// 		// 	"Resumen_solucion",
		// 		// 	"Alcance", "Fecha_Real_Fin", "Motivo", "Plazo", "Region", "Descripción", "Causa"
		// 		// ],
		// 		// properties: [
		// 		// 	"Idlimitacion", {
		// 		// 		path: "Fechainicio",
		// 		// 		formatter: this.formatDate
		// 		// 	}, {
		// 		// 		path: "Fechapfin",
		// 		// 		formatter: this.formatDate
		// 		// 	}, {
		// 		// 		path: "Estacion",
		// 		// 		formatter: jQuery.proxy(this.formatEstacion, this),
		// 		// 		extraParams: [this.getView().getModel("Estaciones").getData().Estaciones]
		// 		// 	}, {
		// 		// 		path: "Equipo",
		// 		// 		formatter: jQuery.proxy(this.formatEquipo, this),
		// 		// 		extraParams: [this.getView().getModel("EquiposTabla").getData().Equipos]
		// 		// 	},
		// 		// 	"Equipoad",
		// 		// 	"Orden",
		// 		// 	"Licencia", {
		// 		// 		path: "Tiposolucion",
		// 		// 		formatter: this.formatTipoSolucion
		// 		// 	},
		// 		// 	"Resumensolucion", {
		// 		// 		path: "Alcance",
		// 		// 		formatter: this.formatAlcance2,
		// 		// 		extraParams: [this.getView().getModel("AlcancesModel").getData().AlcancesModel]
		// 		// 	}, {
		// 		// 		path: "Fecharfin",
		// 		// 		formatter: this.formatDate
		// 		// 	}, {
		// 		// 		path: "Motivo",
		// 		// 		formatter: this.formatMotivo,
		// 		// 		extraParams: [this.getView().getModel("ReporteModel").getData().Reporte]
		// 		// 	}, {
		// 		// 		path: "Plazo",
		// 		// 		formatter: this.formatPlazo,
		// 		// 		extraParams: [this.getView().getModel("ReporteModel").getData().Reporte]
		// 		// 	}, {
		// 		// 		path: "Region",
		// 		// 		extraParams: [this.getView().getModel("ReporteModel").getData().Reporte]
		// 		// 	},
		// 		// 	"Descripcion",
		// 		// 	"Causa"
		// 		// ],
		// 		headers: ["ID limitación", "Tipo limitación", "Alcance", "Estación", "Equipo", "Fecha inicio", "Fecha fin", "Descripción",
		// 			"Causa", "Informante", "Registrante", "Orden", "Licencia", "Fecha real fin", "Tipo solución", "Resumen solución", "Motivo",
		// 			"Plazo", "Equipo Ad", "Informante cancelación", "Registrante cancelación"
		// 		],
		// 		properties: ["Idlimitacion", "Tipolimitacion", {
		// 			path: "Alcance",
		// 			formatter: this.formatAlcance2,
		// 			extraParams: [this.getView().getModel("AlcancesModel").getData().AlcancesModel]
		// 		}, {
		// 			path: "Estacion",
		// 			formatter: jQuery.proxy(this.formatEstacion, this),
		// 			extraParams: [this.getView().getModel("Estaciones").getData().Estaciones]
		// 		}, {
		// 			path: "Equipo",
		// 			formatter: jQuery.proxy(this.formatEquipo, this),
		// 			extraParams: [this.getView().getModel("EquiposTabla").getData().Equipos]
		// 		}, {
		// 			path: "Fechainicio",
		// 			formatter: this.formatDate
		// 		}, {
		// 			path: "Fechapfin",
		// 			formatter: this.formatDate
		// 		}, "Descripcion", "Causa", "Infnombre", "Regnombre", "Orden", "Licencia", {
		// 			path: "Fecharfin",
		// 			formatter: this.formatDate
		// 		}, {
		// 			path: "Tiposolucion",
		// 			formatter: this.formatTipoSolucion
		// 		}, "Resumensolucion", {
		// 			path: "Motivo",
		// 			formatter: this.formatMotivo,
		// 			extraParams: [this.getView().getModel("ReporteModel").getData().Reporte]
		// 		}, {
		// 			path: "Plazo",
		// 			formatter: this.formatPlazo,
		// 			extraParams: [this.getView().getModel("ReporteModel").getData().Reporte]
		// 		}, "Equipoad", "CanSupNombre", "CanJefNombre"],

		// 		fileName: "ReportesLimitaciones.xls",
		// 		serverFilters: this.serverFilters.concat([
		// 			new sap.ui.model.Filter("Empresa", sap.ui.model.FilterOperator.EQ, this.empresa)
		// 		]),
		// 		clientFilters: this.localFilters
		// 	});
		// },

		showMsgStrip: function (New) {
			var oMs = sap.ui.getCore().byId("msgStrip");

			if (oMs) {
				oMs.destroy();
			}
			if (New) {
				this._generateMsgStrip(New);
			}
		},

		_generateMsgStrip: function (New) {

			var oVC = this.getView().byId("PDetail");

			var oMsgStrip = new sap.m.MessageStrip("msgStrip", {
				text: New,
				showIcon: true,
				type: "Information",
				showCloseButton: false,
				enabledFormattedText: true
			}).addStyleClass("customMessageStrip");

			/*var oHbox = new sap.m.HBox({
				width: "100%",
				items: [
					new sap.ui.core.Icon({
						src: "sap-icon://edit",
					}),
					new sap.m.HBox({
						items: [
							sap.m.Text({
								text: "Descripcion:"
							}),
							sap.m.Text({
								text: "CausaDes>Descripcion"
							})
							//texto
						]
					})
				]
			});*/
			oVC.addContent(oMsgStrip);
			//.addContent(oMsgStrip);
		},

		createMessageStrip: function (data) {
			var Descripcion = data.Descripcion;
			var Causa = data.Causa;
			var Resumensolucion = data.Resumensolucion;
			var EquipoAdicional = data.Equipoad;
			// //debugger;

			var newValue = "";
			var values = [];
			if (EquipoAdicional) values.push("Equipo Adicional: " + EquipoAdicional);
			if (Descripcion) values.push("Descripcion: " + Descripcion);
			if (Causa) values.push("Causa: " + Causa);
			if (Resumensolucion) values.push("Resumen Solucion: " + Resumensolucion);
			newValue = values.join("\n\r");
			//newValue = Descripcion + Causa + Resumensolucion;
			//newValue = newValue.substring(0, newValue.length - 4);
			//var oModel = new sap.ui.model.json.JSONModel();
			//this.getView().setModel(oModel, "CausaDes");

			this.showMsgStrip(newValue);
		},

		// onSelect: function (evt) {
		// 	var data = evt.getParameter("listItem").data();
		// 	this.createMessageStrip(data);
		// 	//console.log(data);
		// },
		
		// onSelect: function (evt) {
		// var listItem = evt.getParameter("listItem");
		// if (!listItem) { return; }

		// var ctx = listItem.getBindingContext("ReporteModel");
		// if (!ctx) { return; }

		// var data = ctx.getObject() || {};

		// var parts = [];
		// if (data.Equipoad) { parts.push("Equipo adicional: " + data.Equipoad); }
		// if (data.Descripcion) { parts.push("Descripción: " + data.Descripcion); }
		// if (data.Causa) { parts.push("Causa: " + data.Causa); }
		// if (data.Resumensolucion) { parts.push("Resumen solución: " + data.Resumensolucion); }

		// var txt = parts.length ? parts.join("\n\n") : "Sin detalles disponibles.";
		// var title = "LT " + (data.Idlimitacion || "");

		// // Usá una de estas dos (según si importaste o no):
		// // 1) Si importaste "sap/m/MessageBox" como MessageBox:
		// MessageBox.information(txt, { title: title });

		// },

// onSelect: function (evt) {
//   var li  = evt.getParameter("listItem");
//   if (!li) { return; }

//   var ctx  = li.getBindingContext("ReporteModel");
//   if (!ctx) { return; }

//   var data = ctx.getObject() || {};

//   // Armamos texto plano con saltos de línea (MessageToast no acepta HTML)
//   var parts = [];
//   if (data.Equipoad)        { parts.push("Equipo adicional: " + data.Equipoad); }
//   if (data.Descripcion)     { parts.push("Descripción: "     + data.Descripcion); }
//   if (data.Causa)           { parts.push("Causa: "           + data.Causa); }
//   if (data.Resumensolucion) { parts.push("Resumen solución: "+ data.Resumensolucion); }

//   var body  = parts.length ? parts.join("\n\n") : "Sin detalles disponibles.";
//   var title = "LT " + (data.Idlimitacion || "");

//   MessageToast.show(title + "\n\n" + body, {
//     duration: 10000,            // 10s (ajustá a gusto)
//     width: "36rem",             // ancho similar al popup anterior
//     my: "center bottom",        // dónde está “mi” ancla
//     at: "center bottom",        // dónde se posiciona respecto a la ventana
//     of: window,                 // contra la ventana
//     offset: "0 -24",            // un poco arriba del borde
//     animationTimingFunction: "ease"
//   });
// },

onSelect: function (evt) {
  var li = evt.getParameter("listItem");
  if (!li) { return; }

  var ctx = li.getBindingContext("ReporteModel");
  if (!ctx) { return; }

  var d = ctx.getObject() || {};
  var parts = [];

  if (d.Equipoad)        { parts.push("Equipo adicional: " + d.Equipoad); }
  if (d.Descripcion)     { parts.push("Descripción: "     + d.Descripcion); }
  if (d.Causa)           { parts.push("Causa: "           + d.Causa); }
  if (d.Resumensolucion) { parts.push("Resumen solución: "+ d.Resumensolucion); }

  var text = "LT " + (d.Idlimitacion || "") + "\n\n" +
             (parts.length ? parts.join("\n\n") : "Sin detalles disponibles.");

  var banner = this._getBottomBanner(); // garantiza que existe y está en DOM
  banner.setText(text);
  banner.setVisible(true);              // re-abrir si estaba cerrado
  sap.ui.getCore().applyChanges();      // asegurar render
},

_getBottomBanner: function () {
  if (!this._banner) {
    this._banner = new sap.m.MessageStrip({
      type: "Information",
      showIcon: true,
      showCloseButton: true,
      text: "",
      visible: false,
      close: function () {
        this._banner.setVisible(false);   // no destruir; solo ocultar
      }.bind(this)
    }).addStyleClass("tl-bottom-banner");

    // ⚠️ Lo insertamos en el static area (siempre está presente)
    this._banner.placeAt(sap.ui.getCore().getStaticAreaRef());
  }
  return this._banner;
},


		openDetail: function (evt) {
			var data = evt.getSource().getBindingContext("ReporteModel").getObject();
			this.pruebaPdf(data);
		}
	});
});