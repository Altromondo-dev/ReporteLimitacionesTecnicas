sap.ui.define([
	"sap/ui/core/Control",
	"sap/ui/layout/form/Form",
	"sap/ui/layout/form/FormRenderer"
], function (Control, Form, FormRenderer) {
	"use strict";
	return Control.extend("is.FilterBar", {
		metadata: {
			properties: {
				dataPath: {
					type: "string"
				},
				filterModelName: {
					type: "string"
				},
				filterOptions: {
					type: "any"
				},
				labelSpan: {
					type: "sap.ui.layout.GridSpan"
				},
				fieldSpan: {
					type: "sap.ui.layout.GridSpan"
				},
				customFilters: {
					type: "any"
				}
			},
			aggregations: {
				//maybe i will create another control for this shiet
				_form: {
					type: "sap.ui.layout.form.Form",
					//type: "sap.m.Input",
					multiple: false,
					visibility: "hidden"
				}
			}
		},
		renderer: function (rm, control) {
			control.getForm();
			rm.write("<div");
			rm.writeControlData(control);
			rm.write(">");
			rm.renderControl(control.getAggregation("_form"));
			rm.write("</div>");
		},

		getFilterNames: function () {
			var path = this.getDataPath();
			var modelName = path.split(">")[0];
			var metadata = this.getModel(modelName).getServiceMetadata();
			if (!metadata) return false;
			var entities = metadata.dataServices.schema[0].entityType;
			var route = path.split(">/")[1];
			var entity;
			for (var i = entities.length; i--;) {
				if (entities[i].name === route) {
					entity = entities[i];
					break;
				}
			}
			var fields = entity && entity.property;
			return fields || [];
		},

		init: function () {
			//this.getFilterNames();
		},

		getForm: function () {
			var that = this;
			var filterOptions = this.getFilterOptions() || {};
			this.tinput = new sap.m.Input({
				value: "{FilterValues>/asd}",
				layoutData: new sap.ui.layout.GridData({
					span: that.getFieldSpan() || "L3 M6 S12"
				})
			});
			// this.setAggregation("_form", this.tinput);
			// return this.tinput;
			// return new sap.m.Text({
			// 	text: "something"
			// });
			var filterNames = this.getFilterNames();
			
			if (filterNames === false) {
				this.asyncFilterBuild();
				this._form = new sap.ui.layout.form.Form();
				this.setAggregation("_form", this._form);
				return this._form;
			}
			var formElements = [];

			for (var i = filterNames.length; i--;) {
				var order = filterNames.length;
				var bindingValue = "{" + that.getFilterModelName() + ">/" + filterNames[i].name + "}";
				var label = filterNames[i].name;
				var control;
				
				if (filterOptions[filterNames[i].name]) {
					var params = filterOptions[filterNames[i].name];
					if (params.create === false) {
						continue;
					}
					if (params.order) {
						order = params.order;
					}
					label = params.label || label;
					if (params.customControl) {
						control = params.customControl.setLayoutData(
							new sap.ui.layout.GridData({
								span: that.getFieldSpan() || "L3 M6 S12"
							})
						);
					} else {
						control = new sap.m.Input({
							value: bindingValue,
							layoutData: new sap.ui.layout.GridData({
								span: that.getFieldSpan() || "L3 M6 S12"
							})
						});
					}
				} else {
					control = new sap.m.Input({
						value: bindingValue,
						layoutData: new sap.ui.layout.GridData({
							span: that.getFieldSpan() || "L3 M6 S12"
						})
					});
				}
				formElements.push({
					f: new sap.ui.layout.form.FormElement({
						label: new sap.m.Label({
							text: label,
							layoutData: new sap.ui.layout.GridData({
								span: that.getLabelSpan() || "L3 M6 S12"
							})
						}),
						fields: [
							control
						]
					}),
					o: order
				});

			}

			var customFilters = this.getCustomFilters();

			for (var j = 0; j < customFilters.length; j++) {
				var order = filterNames.length + customFilters.length;
				formElements.push({
					f: new sap.ui.layout.form.FormElement({
						label: new sap.m.Label({
							text: customFilters[j].label,
							layoutData: new sap.ui.layout.GridData({
								span: that.getLabelSpan() || "L3 M6 S12"
							})
						}),
						fields: [
							customFilters[j].control.setLayoutData(
								new sap.ui.layout.GridData({
									span: that.getFieldSpan() || "L3 M6 S12"
								})
							)
						]
					}),
					o: order
				});
			}

			formElements.sort(function (a, b) {
				return a.o - b.o;
			});

			formElements = formElements.map(function (el) {
				return el.f;
			});

			this._form = new sap.ui.layout.form.Form({
				editable: true,
				layout: new sap.ui.layout.form.ResponsiveGridLayout(),
				formContainers: [
					new sap.ui.layout.form.FormContainer({
						formElements: formElements
					})
				]
			});
			this.setAggregation("_form", this._form);
			return this._form;
		},

		getFilterModel: function () {
			if (!this.filterModel) {
				var name = this.getFilterModelName();
				this.filterModel = this.getModel(name);
			}
			return this.filterModel;
		},

		asyncFilterBuild: function () {
			var that = this;
			var path = this.getDataPath();
			var modelName = path.split(">")[0];
			var model = this.getModel(modelName);
			model.metadataLoaded().then(
				function (data) {
					//i rerender after i found out i have the metadata(not the best but it works)
					that.rerender();
				}
			);
		}

		/*oninput: function (oEvent) {
			
		}*/

	});
});