import test from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";
import { available, defaults, preview, roomSummary, select, summary } from "../configuration.mjs";

test("All supported combinations have a complete recap and decodable preview", async () => {
  const sources = new Set();
  for (const type of available(defaults, "type")) {
    for (const shape of available({ type }, "shape")) {
      for (const vents of available({ type, shape }, "vents")) {
        for (const wood of available({ type, shape }, "wood")) {
          const config = { type, shape, vents, wood };
          const src = preview(config);
          assert.ok(Object.values(summary(config)).every(Boolean));
          await sharp("public" + src).resize(32).toBuffer();
          sources.add(src);
        }
      }
    }
  }
  assert.equal(sources.size, 36);
  assert.ok(sources.has("/predogledi/ravni-osnovna-skriti-spodaj.webp"));
});

test("Changing type preserves compatible settings and clears unsupported ones", () => {
  const options = { ...defaults, shape: "polica", wood: "spodaj", vents: "skriti" };
  const corner = select(options, "type", "vogalni");
  assert.deepEqual(corner, { ...options, type: "vogalni" });
  assert.equal(select(corner, "shape", "osnovna").wood, "brez");
  const three = select(corner, "type", "tristranski");
  assert.deepEqual(three, { ...defaults, type: "tristranski", vents: "skriti" });
  assert.deepEqual(select(three, "wood", "spodaj"), three);
});

test("Unknown measurements omit all previously entered dimensions", () => {
  const data = { sirinaProstora: 345, dolzinaProstora: 450, visinaProstora: 250, sirinaStene: 235, dimnik: "Da", rok: "Čim prej" };
  assert.equal(roomSummary(data)["Širina prostora"], "345 cm");
  assert.deepEqual(roomSummary({ ...data, unknown: "on" }), {
    "Mere prostora": "Še niso znane", Dimnik: "Da", "Želeni rok": "Čim prej",
  });
});
