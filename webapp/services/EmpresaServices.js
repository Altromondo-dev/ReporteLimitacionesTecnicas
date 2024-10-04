sap.ui.define([
	"transener/technicalLimitations/services/oDataServices"
], function(oDataServices) {
	"use strict";

	return {

		LoadEmpresa: function(onSuccessCallback, onErrorCallback) {
			var odataModel = oDataServices.getModel();
			odataModel.read("/EmpresaUsuarioSet", {
				success: onSuccessCallback,
				error: onErrorCallback
			});
		}
	};
});