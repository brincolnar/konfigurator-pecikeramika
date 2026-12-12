export const options = {
  type: {
    ravni: ["Ravni kamin", "Pogled na ogenj s sprednje strani."],
    vogalni: ["Vogalni kamin", "Pogled na ogenj z dveh strani."],
    tristranski: ["Tristranski kamin", "Odprt pogled na plamen s treh strani."],
  },
  shape: {
    osnovna: ["Osnovna izvedba", "Čiste linije brez dodatne police."],
    polica: ["S polico", "Vodoravna polica nad kuriščem."],
  },
  vents: { vidni: ["Vidni"], skriti: ["Brez vidnih rešetk"] },
  wood: { brez: ["Brez niše"], levo: ["Levo"], desno: ["Desno"], spodaj: ["Spodaj"] },
  material: { omet: ["Omet"], beton: ["Beton"], kamen: ["Kamen"], keramika: ["Keramika"] },
  tone: {
    bela: ["Bela", "#f7f6f3"], pesek: ["Peščena", "#d9c4a8"], siva: ["Siva", "#aaa9a5"],
    glina: ["Glinena", "#ba7458"], antracit: ["Antracit", "#494a4d"],
  },
  pattern: { ravno: ["Ravna"], zamik: ["Z zamikom"] },
};

export const defaults = {
  type: "ravni", shape: "osnovna", vents: "vidni", wood: "brez",
  material: "omet", tone: "bela", pattern: "ravno",
};

export function available(config, group) {
  const { type, shape } = config;
  if (group === "shape" && type === "tristranski") return ["osnovna"];
  if (group === "wood" && (type === "tristranski" || type === "vogalni" && shape === "osnovna")) {
    return ["brez", "levo", "desno"];
  }
  return Object.keys(options[group]);
}

export function select(config, group, value) {
  if (!available(config, group).includes(value)) return config;
  const next = { ...config, [group]: value };
  if (!available(next, "shape").includes(next.shape)) next.shape = "osnovna";
  if (!available(next, "wood").includes(next.wood)) next.wood = "brez";
  return next;
}

export const preview = ({ type, shape, vents, wood }) =>
  "/predogledi/" + [type, shape, vents, wood].join("-") + ".webp";

export const isPlain = config => config.material === "omet" && config.tone === "bela";

export function previewLink(config, origin) {
  if (isPlain(config)) return new URL(preview(config), origin).href;
  const url = new URL("/", origin);
  url.searchParams.set("izris", Object.keys(defaults).map(key => config[key]).join("-"));
  return url.href;
}

export function parsePreview(value) {
  const parts = value?.split("-");
  const keys = Object.keys(defaults);
  if (parts?.length !== keys.length) return null;
  const config = { ...defaults };
  for (const [index, key] of keys.entries()) {
    if (!available(config, key).includes(parts[index])) return null;
    config[key] = parts[index];
  }
  return config;
}

export function summary(config) {
  return {
    "Tip kamina": options.type[config.type][0],
    Oblika: options.shape[config.shape][0],
    "Čelna obloga": options.material[config.material][0],
    Odtenek: options.tone[config.tone][0],
    ...config.material === "keramika" && { "Postavitev ploščic": options.pattern[config.pattern][0] },
    Vstavek: "Standardni vstavek",
    Zračniki: options.vents[config.vents][0],
    "Prostor za drva": options.wood[config.wood][0],
  };
}

export function roomSummary(data) {
  const measures = data.unknown ? { "Mere prostora": "Še niso znane" } : {
    "Širina prostora": data.sirinaProstora + " cm",
    "Dolžina prostora": data.dolzinaProstora + " cm",
    "Višina prostora": data.visinaProstora + " cm",
    ...data.sirinaStene && { "Širina stene": data.sirinaStene + " cm" },
  };
  return {
    ...measures,
    Dimnik: data.dimnik,
    "Želeni rok": data.rok,
    ...data.kraj && { "Kraj montaže": data.kraj },
  };
}
