// src/components/reader/highlightPalette.ts
/**
* 6 curated clinical ink colors calibrated separately for:
* - Daylight White Paper (`mix-blend-mode: multiply` -> black text stays 100% jet-black)
* - OLED Night Paper (`mix-blend-mode: screen` -> white inverted text stays 100% crisp)
* - Underline & Freehand Pen strokes (high-contrast crisp strokes on both surfaces)
*/
var HIGHLIGHT_STYLES = {
	amber: {
		daylightFill: "#F9DF6D",
		nightFill: "#7A6114",
		daylightStroke: "#C2820A",
		nightStroke: "#FACC15",
		swatch: "bg-[#F5D142]",
		label: "Warm Amber"
	},
	sage: {
		daylightFill: "#8CE8BE",
		nightFill: "#1B664C",
		daylightStroke: "#0F766E",
		nightStroke: "#5EEAD4",
		swatch: "bg-[#5AD4A4]",
		label: "Clinical Sage"
	},
	slate: {
		daylightFill: "#93D1FC",
		nightFill: "#1B5585",
		daylightStroke: "#0369A1",
		nightStroke: "#7DD3FC",
		swatch: "bg-[#64B5F6]",
		label: "Cerulean Sky"
	},
	rose: {
		daylightFill: "#FDA4AF",
		nightFill: "#80283D",
		daylightStroke: "#BE123C",
		nightStroke: "#FDA4AF",
		swatch: "bg-[#FB7185]",
		label: "Alert Rose"
	},
	violet: {
		daylightFill: "#CEC1FE",
		nightFill: "#51398C",
		daylightStroke: "#6D28D9",
		nightStroke: "#C4B5FD",
		swatch: "bg-[#A78BFA]",
		label: "Neuro Violet"
	},
	peach: {
		daylightFill: "#FDC489",
		nightFill: "#804519",
		daylightStroke: "#C2410C",
		nightStroke: "#FDBA74",
		swatch: "bg-[#FB923C]",
		label: "Coral Peach"
	}
};
var PEN_WIDTH_OPTIONS = [
	{
		id: "fine",
		label: "Fine",
		widthPdf: 1.5
	},
	{
		id: "medium",
		label: "Med",
		widthPdf: 2.6
	},
	{
		id: "bold",
		label: "Bold",
		widthPdf: 4.2
	}
];
export { PEN_WIDTH_OPTIONS as n, HIGHLIGHT_STYLES as t };
