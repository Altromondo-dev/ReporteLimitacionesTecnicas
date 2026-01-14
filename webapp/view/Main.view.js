sap.ui.jsview("transener.technicalLimitations.view.Main", {

	/** Specifies the Controller belonging to this View. 
	 * In the case that it is not implemented, or that "null" is returned, this View does not have a Controller.
	 * @memberOf controller.Main
	 */
	getControllerName: function () {
		return "transener.technicalLimitations.controller.Main";
	},

	/** Is initially called once after the Controller has been instantiated. It is the place where the UI is constructed. 
	 * Since the Controller is given to this method, its event handlers can be attached right away.
	 * @memberOf controller.Main
	 */
	/* global is */
	createContent: function (oController) {
		var tableFooter = new sap.m.VBox({
			id: oController.createId("tableFooter"),
			items: [
				new sap.m.HBox({
					justifyContent: sap.m.FlexJustifyContent.End,
					items: [
						new sap.m.Text({
							text: "v1.0.10"
						}).addStyleClass("appVersion"),
						new sap.m.Button({
							text: "Exportar",
							press: [oController.exportToCSV, oController]
						}).addStyleClass("buttonInverted")
					]
				}).addStyleClass("footerExport"),
				new sap.m.Panel({
					id: oController.createId("PDetail")
				})
			]
		}).addStyleClass("tableStickyFooter");

		var oPage = new sap.m.Page({
			id: oController.createId("mainPage"),
			showHeader: false,
			enableScrolling: false,
			content: [
				new sap.m.FlexBox({
					fitContainer: true,
					direction: sap.m.FlexDirection.Column,
					items: [
						new sap.m.Panel({
							content: [
								new sap.m.Title({
									text: "{i18n>GtTitle}",
									textAlign: sap.ui.core.TextAlign.Left
								})
							]
						}).addStyleClass("customPanelTitle"),
						//scroll container
						// new sap.ui.comp.smartfilterbar.SmartFilterBar({
						// 	visible: false,
						// 	useDateRangeType: true,
						// 	entitySet: "LimitacionTecnicaSet",
						// 	id: "smartFilterBar",
						// 	controlConfiguration: [
						// 		new sap.ui.comp.smartfilterbar.ControlConfiguration({
						// 			key: "Fecharfin", //nombre en metadata
						// 			visibleInAdvancedArea: false, //visible
						// 			label: "Fecha", //el label del campo
						// 			index: 3, //el orden
						// 			filterType: sap.ui.comp.smartfilterbar.FilterType.interval,
						// 			controlType: sap.ui.comp.smartfilterbar.ControlType.date, //enum sap.ui.comp.smartfilterbar.ControlType PROBAR
						// 			customControl: new sap.m.DatePicker({
						// 				id: this.createId("FecharfinD")
						// 			}) //por si no es un control default, 
						// 			//deberia tener un ID para poder ser referenciado
						// 		}),
						// 		new sap.ui.comp.smartfilterbar.ControlConfiguration({
						// 			key: "Fechainicio", //nombre en metadata
						// 			visibleInAdvancedArea: false, //visible
						// 			label: "Fecha Inicio", //el label del campo
						// 			index: 3, //el orden
						// 			filterType: sap.ui.comp.smartfilterbar.FilterType.interval,
						// 			controlType: sap.ui.comp.smartfilterbar.ControlType.date, //enum sap.ui.comp.smartfilterbar.ControlType PROBAR
						// 			customControl: new sap.m.DatePicker({
						// 				id: this.createId("Fechainicio")
						// 			}) //por si no es un control default, 
						// 			//deberia tener un ID para poder ser referenciado
						// 		}),
						// 		new sap.ui.comp.smartfilterbar.ControlConfiguration({
						// 			key: "Fechapfin", //nombre en metadata
						// 			visibleInAdvancedArea: false, //visible
						// 			label: "Fecha Fin", //el label del campo
						// 			index: 3, //el orden
						// 			filterType: sap.ui.comp.smartfilterbar.FilterType.interval,
						// 			controlType: sap.ui.comp.smartfilterbar.ControlType.date, //enum sap.ui.comp.smartfilterbar.ControlType PROBAR
						// 		    customControl: new sap.m.DatePicker({
						// 				id: this.createId("FechapfinD")
						// 			}) //por si no es un control default, 
						// 			//deberia tener un ID para poder ser referenciado
						// 		}),
						// 		new sap.ui.comp.smartfilterbar.ControlConfiguration({
						// 			key: "Equipo", //nombre en metadata
						// 			visibleInAdvancedArea: true, //visible
						// 			label: "Equipo", //el label del campo
						// 			customControl: new sap.m.ComboBox({
						// 					id: this.createId("EquipoFilter"),
						// 					items: {
						// 						path: "Equipos>/Equipos",
						// 						template: new sap.ui.core.Item({
						// 							key: "{Equipos>CodigoEquipo}",
						// 							text: "{Equipos>CodigoEquipo} - {Equipos>DescEquipo}"
						// 						})
						// 					},
						// 					selectedKey: "{filterModel>/Equipo}"
						// 				}) //por si no es un control default, 
						// 				//deberia tener un ID para poder ser referenciado
						// 		}),
						// 		new sap.ui.comp.smartfilterbar.ControlConfiguration({
						// 			key: "Estacion", //nombre en metadata
						// 			visibleInAdvancedArea: true, //visible
						// 			label: "Estacion", //el label del campo tenia "Equipo"
						// 			customControl: new sap.m.ComboBox({
						// 					id: this.createId("EstacionFilter"),
						// 					items: {
						// 						path: "Estaciones>/Estaciones",
						// 						template: new sap.ui.core.Item({
						// 							key: "{Estaciones>Estacion}",
						// 							text: "{Estaciones>Codigo} - {Estaciones>Descripcion}"
						// 						})
						// 					},
						// 					selectedKey: "{filterModel>/Estacion}",
						// 					change: jQuery.proxy(oController.onEstacionSelected, oController)
						// 				}) //por si no es un control default, 
						// 				//deberia tener un ID para poder ser referenciado
						// 		})
						// 	]
						// }),
						// new sap.ui.comp.smarttable.SmartTable({
						// 	beforeRebindTable: jQuery.proxy(oController.onSearch, oController),
						// 	ignoredFields: "Infnombre,Firmainf,Regnombre,Firmareg",
						// 	initiallyVisibleFields: "Empresa,Estacion,Resumensolucion,Idlimitacion," +
						// 		"Orden,Licencia,Tipolimitacion,Alcance,Fecharfin,Tiposolucion,Equipo,Fechainicio,Fechapfin,Descripcion,Causa",
						// 	entitySet: "LimitacionTecnicaSet",
						// 	smartFilterId: "smartFilterBar",
						// 	items: [
						// 		new sap.m.Table({
						// 			visible: false,
						// 			fixedLayout: false,
						// 			sticky: [sap.m.Sticky.ColumnHeaders],
						// 			layoutData: new sap.m.FlexItemData({
						// 				styleClass: "overf"
						// 			}),
						// 			alternateRowColors: true,
						// 			columns: [
						// 				new sap.m.Column({
						// 					//width:"90px",
						// 					header: new sap.m.Text({
						// 						text: "Estacion"
						// 					}),
						// 					customData: new sap.ui.core.CustomData({
						// 						key: "p13nData",
						// 						value: {
						// 							columnKey: "Estacion", //columnKey: "Fechahora"9
						// 							columnIndex: 1,
						// 							leadingProperty: "Estacion"
						// 						}
						// 					})
						// 				}),
						// 				new sap.m.Column({
						// 					//width:"90px",
						// 					header: new sap.m.Text({
						// 						text: "Equipo"
						// 					}),
						// 					customData: new sap.ui.core.CustomData({
						// 						key: "p13nData",
						// 						value: {
						// 							columnKey: "Equipo", //columnKey: "Fechahora"9
						// 							columnIndex: 10,
						// 							leadingProperty: "Equipo"
						// 						}
						// 					})
						// 				}),
						// 				new sap.m.Column({
						// 					//width:"120px",
						// 					header: new sap.m.Text({
						// 						text: "Fecha"
						// 					}),
						// 					customData: new sap.ui.core.CustomData({
						// 						key: "p13nData",
						// 						value: {
						// 							columnKey: "Fecharfin", //columnKey: "Fechahora"9
						// 							columnIndex: 8,
						// 							leadingProperty: "Fecharfin"
						// 						}
						// 					})
						// 				}),
						// 				new sap.m.Column({
						// 					width: "90px",
						// 					header: new sap.m.Text({
						// 						text: "Fecha Inicio"
						// 					}),
						// 					customData: new sap.ui.core.CustomData({
						// 						key: "p13nData",
						// 						value: {
						// 							columnKey: "Fechainicio", //columnKey: "Fechahora"9
						// 							columnIndex: 11,
						// 							leadingProperty: "Fechainicio"
						// 						}
						// 					})
						// 				}),
						// 				new sap.m.Column({
						// 					//width:"90px",
						// 					header: new sap.m.Text({
						// 						text: "Fecha Fin"
						// 					}),
						// 					customData: new sap.ui.core.CustomData({
						// 						key: "p13nData",
						// 						value: {
						// 							columnKey: "Fechapfin", //columnKey: "Fechahora"9
						// 							columnIndex: 12,
						// 							leadingProperty: "Fechapfin"
						// 						}
						// 					})
						// 				})
						// 			],
						// 			items: [
						// 				new sap.m.ColumnListItem({
						// 					cells: [
						// 						new sap.m.Text({
						// 							text: {
						// 								parts: ["Estacion", "Estaciones>/Estaciones"],
						// 								formatter: oController.formatEstacion
						// 							}
						// 						}),
						// 						new sap.m.Text({
						// 							text: {
						// 								parts: ["Equipo"],
						// 								formatter: oController.formatEquipo
						// 							}
						// 						}),
						// 						new sap.m.Text({
						// 							text: {
						// 								path: "Fecharfin",
						// 								formatter: oController.formatDateTime
						// 							}
						// 						}),
						// 						new sap.m.Text({
						// 							text: {
						// 								path: "Fechainicio",
						// 								formatter: oController.formatDateTime
						// 							}
						// 						}),
						// 						new sap.m.Text({
						// 							text: {
						// 								path: "Fechapfin",
						// 								formatter: oController.formatDateTime
						// 							}
						// 						})
						// 					]
						// 				})
						// 			]
						// 		}).addStyleClass("noWrap shortTable customTable")
						// 	]
						// }),
						new sap.m.Panel({
							id: oController.createId("filterPanel"),
							headerText: "{i18n>Filtrar}",
							headerToolbar: new sap.m.Toolbar({
								content: [
									new sap.ui.core.Icon({
										src: "sap-icon://filter"
									}).addStyleClass("textBlue"),
									new sap.m.Title({
										titleStyle: sap.ui.core.TitleLevel.H1,
										level: sap.ui.core.TitleLevel.H1,
										text: "{i18n>Filtrar}"
									})
								]
							}),
							expandable: true,
							expanded: false,
							content: [
								new is.FilterBar({
									dataPath: "OperacionesModel>/LimitacionTecnica",
									filterModelName: "filterModel",
									labelSpan: "L2 M3 S6",
									fieldSpan: "L2 M3 S6",
									customFilters: [{
										label: "Fecha Real Fin Desde",
										control: new sap.m.DatePicker({

											dateValue: "{filterModel>/FecharfinFrom}"
										})
									}, {
										label: "Fecha Inicio Desde",
										control: new sap.m.DatePicker({

											dateValue: "{filterModel>/FechainicioFrom}"
										})
									}, {
										label: "Fecha Prevista Desde",
										control: new sap.m.DatePicker({

											dateValue: "{filterModel>/FechapfinFrom}"
										})
									}, {
										label: "Fecha Real Fin Hasta",
										control: new sap.m.DatePicker({

											dateValue: "{filterModel>/FecharfinTo}"
										})
									}, {
										label: "Fecha Inicio Hasta",
										control: new sap.m.DatePicker({

											dateValue: "{filterModel>/FechainicioTo}"
										})
									}, {
										label: "Fecha Prevista Hasta",
										control: new sap.m.DatePicker({

											dateValue: "{filterModel>/FechapfinTo}"
										})
									}, {
										label: "",
										control: new sap.m.CheckBox({
											text: "Vigente",
											selected: "{filterModel>/Vigente}"
										})
									}, {
										label: "",
										control: new sap.m.CheckBox({
											text: "Cerrada",
											selected: "{filterModel>/Cerrada}"
										})
									}

										//{
										// 	displayFormat: "dd/MM/yyyy",
										// 	layoutData: new sap.ui.layout.GridData({
										// 		span: "L4 M4 S8"
										// 	}),
										// 	dateValue: "{Filters>/InicioNoveFrom}"
										// }

									],
									filterOptions: {
										CanSupNombre: {
											create: false
										},
										FirmaCanSup: {
											create: false
										},
										CanJefNombre: {
											create: false
										},
										FirmaCanJef: {
											create: false
										},
										Firmareg: {
											create: false
										},
										Firmainf: {
											create: false
										},
										Infnombre: {
											create: false
										},
										Equipoad: {
											create: false
										},
										Sociedad: {
											create: false
										},
										Fechainicio: {
											create: false
										},
										Fecharfin: {
											create: false
										},
										Fechapfin: {
											create: false
										},
										// Plazo: {
										// 	create: false
										// },
										// Motivo: {
										// 	create: false
										// },
										Regnombre: {
											create: false
										},

										Estacion: {
											order: 1,
											customControl: new sap.m.ComboBox({
												id: this.createId("EstacionFilter"),
												items: {
													path: "Estaciones>/Estaciones",
													template: new sap.ui.core.Item({
														key: "{Estaciones>Estacion}",
														text: "{Estaciones>Codigo} - {Estaciones>Descripcion}"
													})
												},
												selectedKey: "{filterModel>/Estacion}",
												change: jQuery.proxy(oController.onEstacionSelected, oController)
											})
										},
										Equipo: {
											order: 2,
											customControl: new sap.m.ComboBox({
												id: this.createId("EquipoFilter"),
												items: {
													path: "Equipos>/Equipos",
													template: new sap.ui.core.Item({
														key: "{Equipos>CodigoEquipo}",
														text: "{Equipos>CodigoEquipo} - {Equipos>DescEquipo}"
													})
												},
												selectedKey: "{filterModel>/Equipo}"
											})
										},
										// Fecharfin: {
										// 	order: 3,
										// 	label: "Fecha Real Fin",
										// 	customControl: new sap.m.DatePicker({
										// 		dateValue: "{filterModel>/Fecharfin}"
										// 	})
										// },
										// Fechainicio: {
										// 	order: 4,
										// 	label: "Fecha Inicio Desde",
										// 	customControl: new sap.m.DatePicker({
										// 		dateValue: "{filterModel>/Fechainicio}"
										// 	})

										// },

										// Fechapfin: {
										// 	order: 6,
										// 	label: "Fecha Fin Hasta",
										// 	customControl: new sap.m.DatePicker({
										// 		dateValue: "{filterModel>/Fechapfin}"
										// 	})
										// },
										Causa: {
											create: false
										},
										Descripcion: {
											create: false
										},
										Resumensolucion: {
											create: false
										},
										Alcance: {
											customControl: new sap.m.ComboBox({
												items: {
													path: "AlcancesModel>/AlcancesModel",
													template: new sap.ui.core.Item({
														key: "{AlcancesModel>Tipo}",
														text: "{AlcancesModel>Tipo} - {AlcancesModel>Descripcion}"
													})
												},
												selectedKey: "{filterModel>/Alcance}"
											})
										},
										Empresa: {
											create: false
										},
										Tipolimitacion: {
											label: "Tipo limitacion",
											customControl: new sap.m.ComboBox({
												items: {
													path: "TiposModel>/Tipos",
													template: new sap.ui.core.Item({
														key: "{TiposModel>Tipo}",
														text: "{TiposModel>Tipo} - {TiposModel>Descripcion}"
													})
												},
												selectedKey: "{filterModel>/Tipolimitacion}"
											})
										},
										Tiposolucion: {
											label: "Tipo solucion",
											customControl: new sap.m.ComboBox({
												items: [
													new sap.ui.core.Item({
														key: "1",
														text: "Definitivas"
													}),
													new sap.ui.core.Item({
														key: "2",
														text: "Provisorias"
													})
												],
												selectedKey: "{filterModel>/Tiposolucion}"
											})
										},
										Idlimitacion: {
											label: "LT Nro"
										},
										Motivo: {
											customControl: new sap.m.ComboBox({
												// items: {
												// 	path: "MotivoModel>/MotivoModel",
												// 	template: new sap.ui.core.Item({
												// 		key: "{MotivoModel>key}",
												// 		text: "{MotivoModel>key}-{MotivoModel>text}"
												// 	})
												// },
												items: {
													path: "MotivosFilter>/",
													template: new sap.ui.core.Item({
														key: "{MotivosFilter>key}",
														text: "{MotivosFilter>key}-{MotivosFilter>text}"
													})
												},
												selectedKey: "{filterModel>/Motivo}",
												//change: jQuery.proxy(oController.onMotivo, oController)
											})
										},
										Plazo: {
											customControl: new sap.m.ComboBox({
												// items: {
												// 	path: "PlazoModel>/PlazoModel",
												// 	template: new sap.ui.core.Item({
												// 		key: "{PlazoModel>key}",
												// 		text: "{PlazoModel>key}-{PlazoModel>text}"
												// 	})
												// },
												items: {
													path: "PlazosFilter>/",
													template: new sap.ui.core.Item({
														key: "{PlazosFilter>key}",
														text: "{PlazosFilter>key}-{PlazosFilter>text}"
													})
												},
												selectedKey: "{filterModel>/Plazo}",
												//change: jQuery.proxy(oController.onMotivo, oController)
											})
										},
										Region: {
											customControl: new sap.m.ComboBox({
												// items: {
												// 	path: "RegionModel>/RegionModel",
												// 	template: new sap.ui.core.Item({
												// 		key: "{RegionModel>key}",
												// 		text: "{RegionModel>text}"
												// 	})
												// },
												items: {
													path: "RegionFilter>/",
													template: new sap.ui.core.Item({
														key: "{RegionFilter>key}",
														text: "{RegionFilter>text}"
													})
												},
												selectedKey: "{filterModel>/Region}",
												//change: jQuery.proxy(oController.onMotivo, oController)
											})
										}
									}
								}),
								new sap.m.HBox({
									alignItems: sap.m.FlexAlignItems.End,
									justifyContent: sap.m.FlexJustifyContent.End,
									items: [
										new sap.m.Button({
											icon: "sap-icon://clear-filter",
											iconFirst: true,
											text: "{i18n>Clean}",
											tooltip: "{i18n>Clean}",
											press: [oController.onClear, oController]
										}).addStyleClass("CustomButton").addStyleClass("buttonRegular"),
										new sap.m.Button({
											icon: "sap-icon://filter",
											iconFirst: true,
											text: "{i18n>Apply}",
											tooltip: "{i18n>Apply}",
											press: [oController.onFilter, oController]
										}).addStyleClass("CustomButton").addStyleClass("buttonInverted")
									]
								})
							]
						}).addStyleClass("FilterPanel"),
						new sap.m.VBox({
							id: oController.createId("tableContainer"),
							layoutData: new sap.m.FlexItemData({
								growFactor: 1,
								baseSize: "0%"
							}),
							items: [
								new is.Table({
									//visible: false,
									id: oController.createId("tablaIS"),
									itemPress: [oController.onSelect, oController],
									fixedLayout: false,
									// layoutData: new sap.m.FlexItemData({
									// 	styleClass: "overf"
									// }),
									rowCustomData: [
										new sap.ui.core.CustomData({
											key: "Descripcion",
											value: "{ReporteModel>Descripcion}"
										}),
										new sap.ui.core.CustomData({
											key: "DescMotivo",
											value: "{ReporteModel>DescMotivo}"
										}),
										new sap.ui.core.CustomData({
											key: "DescPlazo",
											value: "{ReporteModel>DescPlazo}"
										}),
										new sap.ui.core.CustomData({
											key: "Causa",
											value: "{ReporteModel>Causa}"
										}),
										new sap.ui.core.CustomData({
											key: "Resumensolucion",
											value: "{ReporteModel>Resumensolucion}"
										}),
										new sap.ui.core.CustomData({
											key: "Equipoad",
											value: "{ReporteModel>Equipoad}"
										})
									],
									dataPath: "OperacionesModel>/LimitacionTecnica",
									modelPath: "ReporteModel>/Reportes",
									columnOptions: {
										Firmareg: {
											create: false
										},
										Regnombre: {
											create: false
										},
										Firmainf: {
											create: false
										},
										Infnombre: {
											create: false
										},
										CanSupNombre: {
											create: false
										},
										CanJefNombre: {
											create: false
										},
										FirmaCanJef: {
											create: false
										},
										FirmaCanSup: {
											create: false
										},
										Plazo: {
											create: false, //TODO remover para agregarlo
											order: 11
											// 	create: false
										},
										Motivo: {
											create: false, //TODO remover para agregarlo
											order: 11
											// 	create: false
										},
										Descripcion: {
											//create: false
											order: 16
										},
										Causa: {
											create: false
										},
										Tipolimitacion: {
											create: false
										},
										Empresa: {
											create: false
										},
										Sociedad: {
											create: false
										},
										Equipoad: {
											//create: false
											order: 15,
											label: "Equipo Adicionales"
										},
										Estacion: {
											order: 4
										},
										Region: {
											create: false, //TODO remover para agregarlo
											order: 12
										},
										Resumensolucion: {
											create: false,
											order: 9,
											label: "Resumen solucion"
										},
										Idlimitacion: {
											order: 1,
											label: "LT Nro"
										},
										Orden: {
											create: false, //TODO remover para agregarlo
											order: 6
										},
										Licencia: {
											create: false, //TODO remover para agregarlo
											order: 7
										},
										Alcance: {
											create: false, //TODO remover para agregarlo
											order: 10
										},
										Fecharfin: {
											order: 3,
											label: "Fecha Real Fin"
										},
										Tiposolucion: {
											create: false, //TODO remover para agregarlo
											order: 8,
											label: "Tipo solucion"
										},
										Equipo: {
											order: 5
										},
										Fechainicio: {
											order: 2,
											label: "Fecha Inicio"
										},
										Fechapfin: {
											create: false, //TODO remover para agregarlo
											order: 3,
											label: "Fecha Prevista Fin",
										},
										DescMotivo: {
											custom: new sap.m.Column({
												visible: false,
												header: new sap.m.Text({
													text: "Descripción Motivo",
													width: "125px"
												})
											})
										},
										DescPlazo: {
											custom: new sap.m.Column({
												visible: false,
												header: new sap.m.Text({
													text: "Descripción Plazo",
													width: "125px"
												})
											})
										},
										Buttons: {
											custom: new sap.m.Column({
												header: new sap.m.Text({
													text: "Ver",
													width: "28px",
												})
											})
										}

									},
									cellOptions: {
										DescMotivo: {
											custom: new sap.m.Text({
												text: "{ReporteModel>DescMotivo}"
											})

										},
										DescPlazo: {
											custom: new sap.m.Text({
												text: "{ReporteModel>DescPlazo}"
											})

										},
										Buttons: {
											custom: new sap.ui.core.Icon({
												press: oController.openDetail.bind(oController),
												src: "sap-icon://show"
											})
										},
										Alcance: {
											text: {
												parts: ["ReporteModel>Alcance", "AlcancesModel>/AlcancesModel"],
												//formatter: oController.formatAlcance
												formatter: function (data) {
													if (data == 1) return "Individual";
													if (data == 2) return "Global";
													return "";
												}
											}
										},
										Fechapfin: {
											text: {
												path: "ReporteModel>Fechapfin",
												formatter: oController.formatDate
											}
										},
										Fechainicio: {
											text: {
												path: "ReporteModel>Fechainicio",
												formatter: oController.formatDate
											}
										},
										Fecharfin: {
											text: {
												path: "ReporteModel>Fecharfin",
												formatter: oController.formatDate
											}
										},
										Equipo: {
											text: {
												parts: ["ReporteModel>Equipo", "EquiposTabla>/Equipos"],
												formatter: oController.formatEquipo

											}
										},
										Estacion: {
											text: {
												parts: ["ReporteModel>Estacion", "Estaciones>/Estaciones"],
												//path: "ReporteModel>Estacion",
												formatter: $.proxy(oController.formatEstacion, oController)
											},
											width: "65px",
											wrapping: false,
										},
										Tiposolucion: {
											text: {
												path: "ReporteModel>Tiposolucion",
												formatter: function (data) {
													if (data == 1) return "Definitivas";
													if (data == 2) return "Provisorias";
													return "";
												}
											}
										},
										Plazo: {
											text: {
												//	parts: ["ReporteModel>Plazo", "Estaciones>/Plazo"],
												path: "ReporteModel>Plazo",
												formatter: oController.formatPlazo
												//formatter: $.proxy(oController.formatEstacion, oController)
											}
										},
										Region: {
											text: {
												path: "ReporteModel>Region"
											}
										},
										Motivo: {
											text: {
												//parts: ["ReporteModel>Motivo", "Estaciones>/Motivo"],
												path: "ReporteModel>Motivo",
												formatter: oController.formatMotivo
												//ormatter: oController.formatMotivo
												//formatter: $.proxy(oController.formatEstacion, oController)
											}
										},
										Descripcion: {
											text: {
												path: "ReporteModel>Descripcion"
											},
											width: "650px",
											wrapping: false,
										},
										//Como prueba en Realidad lo que va es Region
										Orden: {
											text: {
												//parts: ["ReporteModel>Motivo", "Estaciones>/Motivo"],
												//path: "ReporteModel>Motivo"
												path: "ReporteModel>Orden",
												formatter: function (num) {
													if (num === "0000000000") {
														return "";
													}
													return num;
												}
											}
										},
										Licencia: {
											text: {
												path: "ReporteModel>Licencia",
												formatter: function (num) {
													if (num === "0000000000") {
														return "";
													}
													return num;
												}
											}
										},
										Equipoad: {
											text: {
												path: "ReporteModel>Equipoad"
											},
											width: "120px",
											wrapping: false,
										}

									}
								}).addStyleClass("noWrap shortTable customTable")
							]
						}).addStyleClass("tableContainer"),
						tableFooter,

					]
				}).addStyleClass("FlexPage").addEventDelegate({
					onkeyup: function (event) {
						var data = event.srcControl.data();
						oController.createMessageStrip(data);
						/*var Descripcion = data.Descripcion;
						var Causa = data.Causa;
						var Resumensolucion = data.Resumensolucion;
						//debugger;
						var newValue = "";
						if (Descripcion) Descripcion = "<b>Descripción:</b>" + Descripcion + "\n\r";
						if (Causa) Causa = "<b>Causa:</b> " + Causa + "\n\r";
						if (Resumensolucion) Resumensolucion = "<b>Resumen Solucion:</b>" + Resumensolucion + "\n\r";

						newValue = Descripcion + Causa + Resumensolucion;
						newValue = newValue.substring(0, newValue.length - 4);
						oController.showMsgStrip(newValue);*/
					}
				})
			],
		});

		var app = new sap.m.App("myApp", {
			initialPage: "oPage"
		});
		app.addPage(oPage);
		return app;
	}

});
