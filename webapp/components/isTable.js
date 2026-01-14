/**
	Trae la data del servicio, no la va a buscar, para agregar columnas hace falta agregarla a la llamada
**/
sap.ui.define([
	"sap/ui/core/Control",
	"sap/m/Table",
	"sap/m/TableRenderer",
	"sap/ui/model/FilterProcessor"
], function (Control, Table, TableRenderer, FilterProcessor) {
	"use strict";
	return Control.extend("is.Table", {
		metadata: {
			properties: {
				dataPath: {
					type: "string"
				},
				columnOptions: {
					type: "any"
				},
				cellOptions: {
					type: "any"
				},
				modelPath: {
					type: "string"
				},
				fixedLayout: {
					type: "boolean"
				},
				itemPress: {
					type: "any"
				},
				defaultCreate: {
					type: "boolean",
					defaultValue: true
				}
			},
			aggregations: {
				//maybe i will create another control for this shiet
				customFilters: {
					type: "sap.ui.core.Control",
					multiple: "true"
				},
				rowCustomData: {
					type: "sap.ui.core.CustomData",
					multiple: "true"
				},
				_table: {
					type: "sap.m.Table",
					//type: "sap.m.Input",
					multiple: false,
					visibility: "hidden"
				}

			}
		},
		renderer: function (rm, control) {
			control.getTable();
			rm.write("<div");
			rm.writeControlData(control);
			rm.writeClasses();
			rm.write(">");
			rm.renderControl(control.getAggregation("_table"));
			rm.write("</div>");
		},

		getKeys: function () {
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
			this.startTableToCSV();
		},

		getTable: function () {
			var keys = this.getKeys();
			var columnOptions = this.getColumnOptions() || {};
			var cellOptions = this.getCellOptions() || {};
			var rowCustomData = this.getRowCustomData();
			if (keys === false) {
				this.asyncTableBuild();
				this._table = new sap.m.Table();
				this.setAggregation("_table", this._table);
				return this._table;
			}
			var columns = [];
			var cells = [];
			for (var i = keys.length; i--;) {
				var index = keys.length;
				var colParams = columnOptions[keys[i].name] || {};
				if (colParams.create === false || (!this.getDefaultCreate() && !colParams.create)) {
					continue;
				}
				var cellParams = cellOptions[keys[i].name] || {};
				columns.push({
					c: new sap.m.Column({
						header: new sap.m.Text({
							text: colParams.label || keys[i].name
						})
					}),
					o: colParams.order || index
				});
				if (!cellParams.text) {
					cellParams.text = "{" + this.getModelName() + ">" + keys[i].name + "}";
				}
				cellParams.wrapping = cellParams.wrapping || false;
				cells.push({
					c: new sap.m.Text(cellParams),
					o: colParams.order || index
				});
			}
			var customCols = Object.values(columnOptions).filter(function (col) {
				return col.custom;
			});
			for (i = 0; i < customCols.length; i++) {
				columns.push({
					c: customCols[i].custom,
					o: customCols[i].order || index
				});
			}
			columns.sort(function (a, b) {
				return a.o - b.o;
			});
			columns = columns.map(function (a) {
				return a.c;
			});
			var customCells = Object.values(cellOptions).filter(function (col) {
				return col.custom;
			});
			for (i = 0; i < customCells.length; i++) {
				cells.push({
					c: customCells[i].custom,
					o: customCells[i].order || index
				});
			}
			cells.sort(function (a, b) {
				return a.o - b.o;
			});
			cells = cells.map(function (a) {
				return a.c;
			});
			this._table = new sap.m.Table({
				growing: true,
				growingThreshold: 100,
				growingScrollToLoad: false,
				sticky: [sap.m.Sticky.ColumnHeaders],
				fixedLayout: this.getFixedLayout() !== false,
				width: "auto",
				itemPress: this.getItemPress() || null,
				columns: columns,
				items: {
					path: this.getModelPath(),
					template: new sap.m.ColumnListItem({
						cells: cells,
						customData: rowCustomData,
						type: sap.m.ListType.Active
					})
				}
			});
			this.setAggregation("_table", this._table);
			return this._table;
		},

		getFilterModel: function () {
			if (!this.filterModel) {
				var name = this.getFilterModelName();
				this.filterModel = this.getModel(name);
			}
			return this.filterModel;
		},

		getModelName: function () {
			if (!this.modelName) {
				this.modelName = this.getModelPath().split(">")[0];
			}
			return this.modelName;
		},

		asyncTableBuild: function () {
			var that = this;
			var path = this.getDataPath();
			var modelName = path.split(">")[0];
			var model = this.getModel(modelName);
			model.metadataLoaded().then(
				function (data) {
					//i rerender after i found out i have the metadata(not the best but it works)
					var a = model.getServiceMetadata();
					that.rerender();
				}
			);
		},

		formatCsvValue: function (value) {
			if (value === null || value === undefined) {
				return "\"\"";
			}
			var text = String(value);
			text = text.replace(/\r\n|\r|\n/g, " ");
			text = text.replace(/"/g, "\"\"");
			return "\"" + text + "\"";
		},

		exportBindingCSV: function (metadata) {
			//TODO hacerlo sin ingresar a la variable de sapui5
			var headers = metadata.headers;
			var properties = metadata.properties; //array of properties in order to headers
			var csv = [];
			csv.push(headers.join(";"));
			var itemsBinding = this.getAggregation("_table").getBinding("items");
			var lengthItems = itemsBinding.oList.length;
			for (var i = 0; i < lengthItems; i++) {
				if (!itemsBinding.aIndices.includes(i)) continue;
				var obj = itemsBinding.oList[i];
				var row = [];
				for (var propertyIndex in properties) {
					var property = properties[propertyIndex];
					if (typeof property === 'object') {
						var value = obj[property.path];
						//this only accepts values, except the property name
						//the property name is the first value sent to the formatter
						if (property.formatter) {
							if (property.extraParams) {
								var args = [value].concat(property.extraParams);
								value = property.formatter.apply(this, args);
							} else {
								value = property.formatter(value);
							}
						}
						row.push(this.formatCsvValue(value));
					} else {
						row.push(this.formatCsvValue(obj[property]));
					}

				}
				csv.push(row.join(";"));
			}
			var string = csv.join('\n');

			var blob = new Blob(['\ufeff' + string], {
				type: 'text/csv;charset=utf-8;'
			});
			if (navigator.msSaveBlob) { // IE 10+
				navigator.msSaveBlob(blob, metadata.fileName);
			} else {
				var link = document.createElement("a");
				var url = URL.createObjectURL(blob);
				var isSafari = navigator.userAgent.indexOf('Safari') != -1 && navigator.userAgent.indexOf('Chrome') == -1;
				if (isSafari) //if Safari open in new window to save file with random filename.
					link.setAttribute("target", "_blank");
				link.setAttribute("href", url);
				link.setAttribute("download", metadata.fileName);
				link.style = "visibility:hidden";
				document.body.appendChild(link);
				link.click();
				document.body.removeChild(link);
			}
			return string;

		},

		exportToCsv: function () {
			var table = this.getAggregation("_table");
			var $table = $(table.getTableDomRef()); //$("#" + table.getId());
			var csv = $table.TableCSVExport({
				delivery: "download",
				separator: ";",
				filename: "ReporteLimitacionesTecnicas.csv"
			});
			//window.location.href = "data:text/csv;charset=UTF-8," + encodeURIComponent(csv);
			//debugger;
		},

		exportOdataToCSV: function (options) {
			var fd = FilterProcessor;
			var formatCsvValue = this.formatCsvValue.bind(this);
			//serverFilters, clientFilters, successCallback, errorCallback
			var serverFilters = options.serverFilters;
			var clientFilters = options.clientFilters;
			var successCallback = options.successCallback;
			var errorCallback = options.errorCallback;
			var headers = options.headers;
			var properties = options.properties; //array of properties in order to headers
			var csv = [];
			csv.push(headers.join(";"));

			function evaluateMultiFilter(multiFilter, obj) {
				var isAnd = !!multiFilter.bAnd;
				var filters = multiFilter.aFilters;
				var result = isAnd;
				for (var i = 0; i < filters.length; i++) {
					var childFilter = filters[i];
					// eslint-disable-next-line no-use-before-define
					var match = evaluateFilter(childFilter, obj);
					if (isAnd) {
						// if operator is AND, first non matching filter breaks
						if (!match) {
							result = false;
							break;
						}
					} else {
						// if operator is OR, first matching filter breaks
						if (match) {
							result = true;
							break;
						}
					}
				}
				return result;
			}

			function evaluateFilter(filter, obj) {
				if (filter.aFilters) {
					return evaluateMultiFilter(filter, obj);
				}
				var fnTest = fd.getFilterFunction(filter);
				var value = obj[filter.sPath];
				if (!filter.fnCompare || filter.bCaseSensitive !== undefined) {
					value = fd.normalizeFilterValue(value, filter.bCaseSensitive);
				}
				return value !== undefined && fnTest(value);
			}

			function groupFilters(aFilters) {
				var sCurPath, mSamePath = {},
					aResult = [];

				function getFilter(aFilters, bAnd) {
					if (aFilters.length === 1) {
						return aFilters[0];
					}
					if (aFilters.length > 1) {
						return new sap.ui.model.Filter(aFilters, bAnd);
					}
					return undefined;
				}

				if (!aFilters || aFilters.length === 0) {
					return undefined;
				}
				// No need for grouping if only a single filter is contained
				if (aFilters.length === 1) {
					return aFilters[0];
				}
				// Collect filters on same path, make sure to keep order as before for compatibility with tests
				aFilters.forEach(function (oFilter) {
					if (oFilter.aFilters || oFilter.sVariable) { // multi/lambda filter
						sCurPath = "__multiFilter";
					} else {
						sCurPath = oFilter.sPath;
					}
					if (!mSamePath[sCurPath]) {
						mSamePath[sCurPath] = [];
					}
					mSamePath[sCurPath].push(oFilter);
				});
				// Create ORed multifilters for all filter groups
				for (var sPath in mSamePath) {
					aResult.push(getFilter(mSamePath[sPath], sPath === "__multiFilter")); // multi filters are ANDed
				}

				return getFilter(aResult, true); //AND
			}

			var clientFilter = clientFilters && groupFilters(clientFilters);

			var oDataModelName = this.getDataPath().split("/")[0];
			var oDataModel;
			if (oDataModelName.length) {
				oDataModel = this.getModel(oDataModelName.slice(0, -1));
			} else {
				oDataModel = this.getModel();
			}

			oDataModel.read("/" + this.getDataPath().split("/")[1] + "Set", {
				filters: serverFilters || [],
				success: function (data) {
					var arr = data.results;
					if (clientFilter) {
						arr = arr.filter(function (obj) {
							return evaluateFilter(clientFilter, obj);
						});
					}
					for (var i = 0; i < arr.length; i++) {
						var obj = arr[i];
						var row = [];
						for (var propertyIndex in properties) {
							var property = properties[propertyIndex];
							if (typeof property === 'object') {
								var value = obj[property.path];
								//this only accepts values, except the property name
								//the property name is the first value sent to the formatter
								if (property.formatter) {
									if (property.extraParams) {
										var args = [value].concat(property.extraParams);
										value = property.formatter.apply(this, args);
									} else {
										value = property.formatter(value);
									}
								}
								row.push(formatCsvValue(value));
							} else {
								row.push(formatCsvValue(obj[property]));
							}
						}
						csv.push(row.join(";"));
					}

					var string = csv.join('\n');

					var blob = new Blob(['\ufeff' + string], {
						type: 'text/csv;charset=utf-8;'
					});
					if (navigator.msSaveBlob) { // IE 10+
						navigator.msSaveBlob(blob, options.fileName);
					} else {
						var link = document.createElement("a");
						var url = URL.createObjectURL(blob);
						var isSafari = navigator.userAgent.indexOf('Safari') != -1 && navigator.userAgent.indexOf('Chrome') == -1;
						if (isSafari) //if Safari open in new window to save file with random filename.
							link.setAttribute("target", "_blank");
						link.setAttribute("href", url);
						link.setAttribute("download", options.fileName);
						link.style = "visibility:hidden";
						document.body.appendChild(link);
						link.click();
						document.body.removeChild(link);
					}
					if (successCallback) successCallback(1);

				},
				error: function (err) {
					if (errorCallback) errorCallback(err);
				}
			});

		},

		startTableToCSV: function () {
			/*$.getScript("components/isTableExt/table2CSV.js", function () {
				//alert("Script loaded but not necessarily executed.");
			});*/

			jQuery.fn.TableCSVExport = function (e) {
				var t = [],
					r = this,
					n = 0 == (e = jQuery.extend({
						separator: ",",
						header: [],
						columns: [],
						extraHeader: "",
						extraData: [],
						insertBefore: "",
						delivery: "popup",
						emptyValue: "",
						showHiddenRows: !1,
						rowFilter: "",
						filename: "download.csv"
					}, e)).columns.length,
					i = [],
					o = 0,
					a = null,
					l = e.header.length,
					d = [];
				if (l > 0) {
					if (n)
						for (var u = 0; u < l; u++) e.header[u] == e.insertBefore && (d[d.length] = y(e.extraHeader), a = u), d[d.length] = y(e.header[
							u]);
					else if (!n)
						for (var s = 0; s < l; s++)
							for (u = 0; u < e.columns.length; u++) e.columns[u] == e.header[s] && (e.columns[u] == e.insertBefore && (d[d.length] = y(e.extraHeader),
								a = s), d[d.length] = y(e.header[s]), i[o] = s, o++)
				} else f(r).find("th").each(function () {
					("none" != jQuery(this).css("display") || e.showHiddenRows) && (d[d.length] = y(jQuery(this).html()))
				});
				if (m(d), n) {
					var h = 0;
					c(r).each(function () {
						var t = [],
							r = 0;
						f(this).find("td").each(function () {
							r == a && (t[t.length] = jQuery.trim(e.extraData[h - 1])), ("none" != jQuery(this).css("display") || e.showHiddenRows) &&
								("" == jQuery.trim(jQuery(this).html()) ? t[t.length] = y(e.emptyValue) : t[t.length] = jQuery.trim(y(jQuery(this).html()))),
								r++
						}), m(t), h++
					})
				} else {
					h = 0;
					c(r).each(function () {
						var t = [],
							r = 0,
							n = 0;
						f(this).find("td").each(function () {
							r in i && n == a && (t[t.length] = jQuery.trim(y(e.extraData[h - 1]))), ("none" != jQuery(this).css("display") || e.showHiddenRows) &&
								r in i && (t[t.length] = jQuery.trim(y(jQuery(this).html()))), r++, n++
						}), m(t), h++
					})
				}

				function c(t) {
					return jQuery(t).find("tr" + e.rowFilter)
				}

				function f(t) {
					return e.showHiddenRows ? jQuery(t) : jQuery(t).filter(":visible")
				}
				return "popup" == e.delivery || "download" == e.delivery ? function (t) {
					{
						if ("download" == e.delivery) {
							var r = new Blob(["\ufeff" + t], {
								type: "text/csv;charset=utf-8;"
							});
							if (navigator.msSaveBlob) navigator.msSaveBlob(r, e.filename);
							else {
								var n = document.createElement("a"),
									i = URL.createObjectURL(r),
									o = -1 != navigator.userAgent.indexOf("Safari") && -1 == navigator.userAgent.indexOf("Chrome");
								o && n.setAttribute("target", "_blank"), n.setAttribute("href", i), n.setAttribute("download", e.filename), n.style =
									"visibility:hidden", document.body.appendChild(n), n.click(), document.body.removeChild(n)
							}
							return !0
						}
						var a = window.open("", "csv", "height=400,width=600");
						return a.document.write("<html><head><title>CSV</title>"), a.document.write("</head><body >"), a.document.write(
							'<textArea cols=70 rows=15 wrap="off" >'), a.document.write(t), a.document.write("</textArea>"), a.document.write(
							"</body></html>"), a.document.close(), !0
					}
				}(t.join("\n")) : t.join("\n");

				function m(r) {
					var n = r.join("");
					if (r.length > 0 && "" != n) {
						var i = r.join(e.separator);
						t[t.length] = jQuery.trim(i)
					}
				}

				function y(e) {
					var t = new RegExp(/["]/g),
						r = e.replace(t, '""');
					return null != (r = r.replace("<br>", " ")) && "object" == typeof r || (r = "<span>" + r + "</span>"), "" == (r = $(r).text().trim()) ?
						"" : '"' + r + '"'
				}
			};
		}

		/*oninput: function (oEvent) {
			
		}*/

	});
});
