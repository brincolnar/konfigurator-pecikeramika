import sharp from "sharp";
import { mkdir } from "node:fs/promises";

// Rows are specified in the same order as the wood storage controls.
const variants = [
  ["ravni-osnovna", "vidni", "kamini/ravni.jpg", "drvalevo.jpg", "drvadesno.jpg", "drvaspodajzracnik.png"],
  ["ravni-osnovna", "skriti", "ravni/vstavek/osnoven_vstavek.png", "drvalevobrezzracnikov.png", "drvadesnobrezzracnikov.png", "drvaspodajzracnik.png"],
  ["ravni-polica", "vidni", "ravni/resetki/zračnika_polica.png", "drvalevopolicazracnik.png", "drvadesnopolicazracnik.png", "drvaspodajpolicazracnik.png"],
  ["ravni-polica", "skriti", "ravni/vstavek/polica_vstavek.png", "policadrvalevo.png", "policadrvadesno.png", "drvaspodajpolica.png"],
  ["vogalni-osnovna", "vidni", "kamini/vogalni.jpg", "osnoven_drvalevo_zracnik.png", "osnoven_drvadesno_zracnik.png"],
  ["vogalni-osnovna", "skriti", "vogalni/vstavek/osnoven_vstavek.png", "osnoven_drvalevo.png", "osnoven_drvadesno.png"],
  ["vogalni-polica", "vidni", "vogalni/resetki/polica_resetka.png", "polica_drvaleva_zracnik.png", "polica_drva_desno_zracnik.png", "polica_drva_spodaj_zracniki.png"],
  ["vogalni-polica", "skriti", "vogalni/vstavek/polica_vstavek.png", "polica_drvaleva.png", "polica_drva_desnno.png", "polica_drva_spodaj.jpg"],
  ["tristranski-osnovna", "vidni", "kamini/tristranski.jpg", "drvalevo_zracniki.png", "drvadesno_zracniki.jpg"],
  ["tristranski-osnovna", "skriti", "tristranski/vstavek/standarden_vstavek.png", "drvalevo_brezzracnikov.png", "drvadesno_brezzracnikov.png"],
];

const output = "public/predogledi";
await mkdir(output, { recursive: true });

for (const [model, vent, ...photos] of variants) {
  const [type, shape] = model.split("-");
  for (const [index, file] of photos.entries()) {
    const wood = ["brez", "levo", "desno", "spodaj"][index];
    const id = [model, vent, wood].join("-");
    const path = index ? type + "/drva/" + file : file;
    const source = sharp("public/" + path);
    const { width, height } = await source.metadata();
    // Exclude the white page borders of the original CAD exports.
    const narrow = type === "ravni" && index && shape === "polica";
    const left = Math.ceil(width * (type === "vogalni" || !index && type === "tristranski" ? .069 : .038));
    const top = Math.ceil(height * (narrow && !file.startsWith("policadrvadesno") ? .029 : .107));
    const crop = { left, top, width: width - left - Math.ceil(width * .038), height: height - top - Math.ceil(height * (narrow ? .066 : .076)) };
    if (id === "ravni-osnovna-skriti-spodaj") {
      // The wood niche has only one export. Use the plain section of the same
      // fireplace face directly below the upper grille to show the closed finish.
      const panel = await source.clone().extract({ left: 290, top: 410, width: 295, height: 65 }).png().toBuffer();
      source.composite([{ input: panel, left: 290 - left, top: 315 - top }]);
    }
    const photo = await source.extract(crop).png().toBuffer();
    await sharp(photo).resize({width: 1200, withoutEnlargement: true}).webp({quality: 90}).toFile(output + "/" + id + ".webp");
    if (!index && vent === "vidni") {
      await sharp(photo).resize(300).webp({quality: 86}).toFile(output + "/" + model + "-mini.webp");
    }
  }
}
