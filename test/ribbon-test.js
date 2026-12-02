import assert from "node:assert";
import {it} from "vitest";
import {goldMedal, interpolateRibbon, interpolateRibbonEnds, ribbonEnds, ribbonStops} from "d3-interpolate";
import {assertInDelta} from "./asserts.js";

function channels(string) {
  const match = /^rgb\((\d+), (\d+), (\d+)\)$/.exec(string);
  assert(match, `${string} should be an opaque rgb color`);
  return [+match[1], +match[2], +match[3]];
}

function assertColor(actual, expected) {
  assertInDelta(channels(actual), expected, 0.5);
}

it("interpolateRibbon() pins the five ribbon stops at fifth-nothing intervals", () => {
  const i = interpolateRibbon();
  for (let k = 0; k < ribbonStops.length; ++k) {
    assertColor(i(k / (ribbonStops.length - 1)), ribbonStops[k]);
  }
});

it("interpolateRibbon() lands on the gold medal at halfway, not a blend of the ends", () => {
  const i = interpolateRibbon();
  assertColor(i(0.5), [220, 180, 40]);
  assert.strictEqual(i(0.5), "rgb(220, 180, 40)");
  assertInDelta(goldMedal, [220, 180, 40], 0.5);
  // Red is the highest channel and blue the lowest at the medal.
  const [r, g, b] = channels(i(0.5));
  assert(r > g && g > b);
});

it("interpolateRibbon() reads the interior pins at a quarter and three-quarters", () => {
  const i = interpolateRibbon();
  assertColor(i(0.25), [120, 110, 60]);
  assertColor(i(0.75), [130, 170, 65]);
  // A quarter of the way red is barely above green; at three-quarters green leads.
  const q1 = channels(i(0.25));
  const q3 = channels(i(0.75));
  assert.strictEqual(q1[0] - q1[1], 10);
  assert.strictEqual(q3[1] - q3[0], 40);
});

it("interpolateRibbon() rises through red then falls, with green always high", () => {
  const i = interpolateRibbon();
  const stops = [0, 0.25, 0.5, 0.75, 1].map(t => channels(i(t)));
  assertInDelta(stops.map(c => c[0]), [20, 120, 220, 130, 40], 0.5);
  assertInDelta(stops.map(c => c[1]), [40, 110, 180, 170, 160], 0.5);
  assertInDelta(stops.map(c => c[2]), [80, 60, 40, 65, 90], 0.5);
});

it("interpolateRibbonEnds() paints only the two ends, skipping the medal", () => {
  const i = interpolateRibbonEnds();
  assertColor(i(0), [20, 40, 80]);
  assertColor(i(1), [40, 160, 90]);
  assertColor(i(0.25), [25, 70, 83]);
  assertColor(i(0.5), [30, 100, 85]);
  assertColor(i(0.75), [35, 130, 88]);
});

it("interpolateRibbon() reads higher red and green than the two-end ribbon, but lower blue", () => {
  const ribbon = interpolateRibbon();
  const ends = interpolateRibbonEnds();
  for (const t of [0.25, 0.75]) {
    const a = channels(ribbon(t)), b = channels(ends(t));
    assert.strictEqual(a[0] - b[0], 95);
    assert.strictEqual(a[1] - b[1], 40);
    assert.strictEqual(b[2] - a[2], 23);
  }
  const a = channels(ribbon(0.5)), b = channels(ends(0.5));
  assert.strictEqual(a[0] - b[0], 190);
  assert.strictEqual(a[1] - b[1], 80);
  assert.strictEqual(b[2] - a[2], 45);
});

it("interpolateRibbonEnds() is gray at halfway where the ribbon shows the medal", () => {
  const ends = channels(interpolateRibbonEnds()(0.5));
  assert.strictEqual(ends[0], 30); // red collapses
  assert(ends[1] > ends[0] && ends[1] > ends[2]); // green leads, red trails
  // Two-end red climbs by 5 per quarter, green by 30.
  const i = interpolateRibbonEnds();
  assertInDelta([0, 0.25, 0.5, 0.75, 1].map(t => channels(i(t))[0]), [20, 25, 30, 35, 40], 0.5);
  assertInDelta([0, 0.25, 0.5, 0.75, 1].map(t => channels(i(t))[1]), [40, 70, 100, 130, 160], 0.5);
});

it("ribbonEnds() exposes exactly the night-blue and leaf-green pins", () => {
  assert.deepStrictEqual(ribbonEnds, [[20, 40, 80], [40, 160, 90]]);
});

it("interpolateRibbon(stops) accepts a custom list of pins", () => {
  const i = interpolateRibbon([[0, 0, 0], [255, 255, 255]]);
  assert.strictEqual(i(0.5), "rgb(128, 128, 128)");
});
