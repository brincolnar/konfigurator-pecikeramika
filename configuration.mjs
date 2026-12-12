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
};

export const defaults = { type: "ravni", shape: "osnovna", vents: "vidni", wood: "brez" };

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

export function summary(config) {
  return {
    "Tip kamina": options.type[config.type][0],
    Oblika: options.shape[config.shape][0],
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
