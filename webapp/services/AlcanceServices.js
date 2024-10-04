sap.ui.define([
	"transener/technicalLimitations/services/oDataServices"
], function(oDataServices) {
	"use strict";

	return {

		LoadAlcance: function(onSuccessCallback, onErrorCallback) {
			var filters = [];
            
            var dominio = "ZZALCANCE";
			filters.push(new sap.ui.model.Filter("Domname", sap.ui.model.FilterOperator.EQ, dominio));
			
			var odataModel = oDataServices.getModel();
			odataModel.read("/TipoLimitacionSet", {
				filters: filters,
				success: onSuccessCallback,
				error: onErrorCallback
			});
		}
	};
});