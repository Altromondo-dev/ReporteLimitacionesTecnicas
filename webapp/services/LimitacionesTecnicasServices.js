sap.ui.define([
	"transener/technicalLimitations/services/oDataServices"
], function (oDataServices) {
	"use strict";

	return {

		LoadLimitacionesTecnicas: function (Empresa, filters, onSuccessCallback, onErrorCallback) {
			if(!filters) filters = [];
			filters.push(new sap.ui.model.Filter("Empresa", sap.ui.model.FilterOperator.EQ, Empresa));
			var odataModel = oDataServices.getModel();
			odataModel.read("/LimitacionTecnicaSet", {
				filters: filters,
				urlParameters: {
					//no parece que lo necesitemos, pero si algo anda mal descomentarlo y agregar todos los campos que
					//quieras buscar
					//"$select": "Empresa,Estacion,Resumensolucion,Causa,Motivo,Plazo,Descripcion,Idlimitacion,Orden,Licencia,Tipolimitacion,Alcance,Fecharfin,Tiposolucion,Equipo,Fechainicio,Fechapfin,Region"
				},
				success: onSuccessCallback,
				error: onErrorCallback
			});
		}
	};
});