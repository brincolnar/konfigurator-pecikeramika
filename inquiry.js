import { preview, roomSummary, summary } from "./configuration.mjs";

const key = import.meta.env.PK_WEB3FORMS_KEY?.trim();
const recipient = "zan.colnar@peci-keramika.si";
export const attachmentsEnabled = Boolean(key && import.meta.env.PK_WEB3FORMS_ATTACHMENTS === "true");

export function readFields(form) {
  return Object.fromEntries([...new FormData(form)].map(([name, value]) =>
    [name, typeof value === "string" ? value.trim() : value]));
}

export function fieldError(field) {
  const { value, type, validity, min, max, required } = field;
  if (type === "number" && (validity.badInput || value && !validity.valid)) {
    return "Vnesite celo število med " + min + " in " + max + " cm.";
  }
  if (required && !value.trim()) return "Izpolnite obvezno polje.";
  if (type === "email" && (!validity.valid || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()))) {
    return "Vnesite veljaven e-poštni naslov.";
  }
  if (type === "file" && field.files.length) {
    const file = field.files[0];
    if (!["image/jpeg", "image/png", "application/pdf"].includes(file.type) || !file.size || file.size > 5000000) {
      return "Izberite datoteko JPG, PNG ali PDF do 5 MB.";
    }
  }
  return "";
}

export function validate(section) {
  let first;
  for (const field of section.querySelectorAll("input:enabled")) {
    const error = fieldError(field);
    if (!error) continue;
    first ??= field;
    field.setAttribute("aria-invalid", "true");
    const id = "error-" + field.name;
    field.setAttribute("aria-describedby", id);
    const message = document.getElementById(id) ?? document.createElement("small");
    message.id = id;
    message.textContent = error;
    field.after(message);
  }
  first?.focus();
  first?.scrollIntoView({ block: "center" });
  return !first;
}

export function clearError(field) {
  field.removeAttribute("aria-invalid");
  field.removeAttribute("aria-describedby");
  document.getElementById("error-" + field.name)?.remove();
}

export function inquiry(config, data) {
  const details = {
    ...summary(config),
    Predogled: new URL(preview(config), location.origin).href,
    ...roomSummary(data),
    "Ime in priimek": data.ime,
    "E-pošta": data.epasta,
    Telefon: data.telefon,
    Opombe: data.opombe,
  };
  const message = Object.entries(details).filter(([, value]) => value)
    .map(([label, value]) => label + ": " + value).join("\n");
  const subject = "Povpraševanje za kamin — " + details["Tip kamina"] + " (" + data.ime + ")";
  const draft = "mailto:" + recipient + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(message);
  const fields = {
    access_key: key, subject, from_name: "Konfigurator Peči Keramika",
    email: data.epasta, replyto: data.epasta, botcheck: "", message, ...details,
  };
  return { draft, fields, file: data.attachment?.size ? data.attachment : null };
}

export async function send({ draft, fields, file }) {
  if (!key) {
    location.href = draft;
    return false;
  }
  const headers = { Accept: "application/json" };
  let body;
  if (file) {
    body = new FormData();
    for (const [name, value] of Object.entries(fields)) body.append(name, value);
    body.append("attachment", file);
  } else {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(fields);
  }
  const response = await fetch("https://api.web3forms.com/submit", {
    method: "POST", headers, body, signal: AbortSignal.timeout(25000),
  });
  if (!response.ok || !(await response.json()).success) throw new Error("Oddaja ni potrjena");
  return true;
}
