import test from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";
import { available, defaults, parsePreview, preview, previewLink, roomSummary, select, summary } from "../configuration.mjs";
import { facade } from "../facades.mjs";

test("All supported combinations have a complete recap and decodable preview", async () => {
  const sources = new Set();
  for (const type of available(defaults, "type")) {
    for (const shape of available({ type }, "shape")) {
      for (const vents of available({ type, shape }, "vents")) {
        for (const wood of available({ type, shape }, "wood")) {
          const config = { ...defaults, type, shape, vents, wood };
          const src = preview(config);
          const [face, opening] = facade(config);
          assert.ok(face[0] <= opening[0] && face[1] >= opening[1]);
          assert.ok(face[2] <= opening[2] && face[4] > opening[4]);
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

test("A finish preview can be reopened without embedding personal data", () => {
  const origin = "https://example.com";
  assert.equal(previewLink(defaults, origin), origin + preview(defaults));
  const config = { ...defaults, material: "keramika", tone: "glina", pattern: "zamik", shape: "polica" };
  const link = new URL(previewLink({ ...config, ime: "Test", epasta: "test@example.com" }, origin));
  assert.deepEqual(parsePreview(link.searchParams.get("izris")), config);
  assert.ok(!link.href.includes("test"));
  assert.equal(summary(config)["Postavitev ploščic"], "Z zamikom");
  assert.ok(!("Postavitev ploščic" in summary(select(config, "material", "omet"))));
  assert.equal(parsePreview("tristranski-polica-vidni-brez-omet-siva-ravno"), null);
  assert.equal(parsePreview("ravni-osnovna-vidni-brez-omet-invalid-ravno"), null);
  assert.equal(parsePreview(null), null);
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
