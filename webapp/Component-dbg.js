sap.ui.define([
	"sap/ui/core/UIComponent",
	"sap/ui/Device",
	"transener/reportelimitaciones/model/models",
	"transener/reportelimitaciones/components/isComboBox",
	"transener/reportelimitaciones/components/isFilterBar",
	"transener/reportelimitaciones/components/isTable"
], function(UIComponent, Device, models, isComboBox, isFilterBar, isTable) {
	"use strict";

	return UIComponent.extend("transener.reportelimitaciones.Component", {

		metadata: {
			manifest: "json"
		},

		/**
		 * The component is initialized by UI5 automatically during the startup of the app and calls the init method once.
		 * @public
		 * @override
		 */
		init: function() {
			// call the base component's init function
			UIComponent.prototype.init.apply(this, arguments);

			// set the device model
			this.setModel(models.createDeviceModel(), "device");
		}
	});
});