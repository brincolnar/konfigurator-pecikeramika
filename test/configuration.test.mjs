import test from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";
import { available, defaults, parsePreview, preview, previewLink, roomSummary, select, summary } from "../configuration.mjs";
import { benchPanels, facade, sidePanels } from "../facades.mjs";

function* configurations() {
  for (const type of available(defaults, "type")) {
    for (const shape of available({ type }, "shape")) {
      for (const vents of available({ type, shape }, "vents")) {
        for (const wood of available({ type, shape }, "wood")) {
          yield { ...defaults, type, shape, vents, wood };
        }
      }
    }
  }
}

test("All supported combinations have a complete recap and decodable preview", async () => {
  const sources = new Set();
  for (const config of configurations()) {
    const src = preview(config);
    const [face, opening] = facade(config);
    assert.ok(face[0] <= opening[0] && face[1] >= opening[1]);
    assert.ok(face[2] <= opening[2] && face[4] > opening[4]);
    assert.ok(Object.values(summary(config)).every(Boolean));
    await sharp("public" + src).resize(32).toBuffer();
    sources.add(src);
  }
  assert.equal(sources.size, 36);
  assert.ok(sources.has("/predogledi/ravni-osnovna-skriti-spodaj.webp"));
});

test("Right panels meet the front at each shelf level and stop at glass or a bench", () => {
  for (const config of configurations()) {
    const src = preview(config);
    const [face, opening, shelf] = facade(config);
    const panels = sidePanels(config);
    for (const [left, right, top, rearTop, bottom, rearBottom] of panels) {
      assert.ok(left < right && top < bottom && rearTop < rearBottom, src);
      assert.ok(right <= 300 && rearBottom <= 300, src);
    }
    if (shelf) {
      const upper = panels.shift();
      assert.equal(upper[0], shelf[1], src);
      assert.equal(upper[4], shelf[2], src);
    }
    const [main, lower] = panels;
    assert.equal(main[0], face[1], src);
    assert.equal(main[2], shelf?.[2] ?? face[3], src);
    if (config.type === "ravni") {
      assert.ok(main[4] > opening[3], src);
    } else {
      assert.equal(main[4], opening[3], src);
      assert.equal(Boolean(lower), config.wood !== "desno", src);
      if (lower) {
        assert.equal(lower[2], opening[5], src);
        assert.ok(lower[3] > main[5], src);
      }
    }
    if (config.wood === "desno") assert.ok(panels.at(-1)[4] < face[5], src);
    else assert.equal(panels.at(-1)[4], face[5], src);
  }
});

test("Bench surrounds meet the body and leave the log opening below the seat", () => {
  for (const config of configurations()) {
    const bench = benchPanels(config);
    const src = preview(config);
    if (config.wood === "brez" || config.wood === "spodaj") {
      assert.equal(bench, null, src);
      continue;
    }
    const [[left, right]] = facade(config);
    const [a, b, topLeft, topRight, lowLeft, lowRight] = bench.front;
    const [x1, x2, y1, y2] = bench.logs;
    assert.ok(a <= x1 && x1 < x2 && x2 <= b, src);
    assert.ok(topLeft < y1 && y1 < lowLeft && topRight < y2 && y2 < lowRight, src);
    if (config.wood === "levo") {
      assert.equal(b, left, src);
    } else {
      assert.equal(a, right, src);
      assert.equal(bench.side[0], b, src);
      assert.ok(bench.side[1] > b, src);
    }
  }
});

test("Straight fireplace cutouts restore the dark frame and niche, without white cladding", async () => {
  for (const config of configurations()) {
    if (config.type !== "ravni" || config.shape !== "osnovna") continue;
    const src = preview(config);
    const [, opening, , niche] = facade(config);
    const pixels = await sharp("public" + src).resize(1200, 1200, { fit: "fill" }).greyscale().raw().toBuffer();
    const check = (x, y) => {
      const light = pixels[Math.round(y * 4) * 1200 + Math.round(x * 4)];
      assert.ok(light < 160, `${src} has a bright cutout edge at ${x}, ${y}`);
    };
    const [a, b, c, d, e, f] = opening;
    for (let i = 1; i < 100; i++) {
      const t = i / 100;
      check(a, c + t * (e - c));
      check(b, d + t * (f - d));
      check(a + t * (b - a), c + t * (d - c));
      check(a + t * (b - a), e + t * (f - e));
      if (niche) {
        const [left, right, y1, y2] = niche;
        check(left + t * (right - left), y1 + t * (y2 - y1));
      }
    }
  }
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
