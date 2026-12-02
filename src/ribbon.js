import {rgb as colorRgb} from "d3-color";
import piecewise from "./piecewise.js";
import rgb from "./rgb.js";

// The ribbon’s five pins, left to right: night blue at the left end, the gold
// medal in the middle, leaf green at the right end. The two interior pins are
// what the ribbon actually reads at a quarter and three-quarters of the way.
export var ribbonStops = [
  [20, 40, 80], // 0.00 night blue
  [120, 110, 60], // 0.25
  [220, 180, 40], // 0.50 gold medal
  [130, 170, 65], // 0.75
  [40, 160, 90] // 1.00 leaf green
];

// The gold medal sits at the midpoint of the ribbon, not between the ends.
export var goldMedal = ribbonStops[2];

// Painting only the two ends never passes through the medal: halfway along
// that ribbon is a flat gray-green, rgb(30, 100, 85).
export var ribbonEnds = [ribbonStops[0], ribbonStops[ribbonStops.length - 1]];

function toHex(stops) {
  return stops.map(function(stop) {
    return colorRgb(stop[0], stop[1], stop[2]).formatHex();
  });
}

// piecewise(interpolateRgb, …) touches every pin exactly, so t = 0.5 returns
// the gold medal itself rather than a blend of its neighbors.
export function interpolateRibbon(stops) {
  return piecewise(rgb, toHex(stops || ribbonStops));
}

// A two-stop ribbon: straight RGB interpolation from night blue to leaf green.
export function interpolateRibbonEnds() {
  return piecewise(rgb, toHex(ribbonEnds));
}

export default interpolateRibbon;
