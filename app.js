import { available, defaults, isPlain, options, parsePreview, preview, roomSummary, select, summary } from "./configuration.mjs";
import { paintFinish, paintSample } from "./finishes.js";
import { attachmentsEnabled, clearError, inquiry, readFields, send, validate } from "./inquiry.js";

const steps = [
  ["Tip kamina", "Izberite tip kamina", "S katere strani želite opazovati ogenj?", "Nadaljuj na oblogo"],
  ["Obloga", "Oblika in obloga", "Izberite obliko in videz čelne obloge. Standardni vstavek je vključen.", "Nadaljuj na dodatke"],
  ["Dodatki", "Prilagodite podrobnosti", "Položaj drv izberite glede na pogled od spredaj.", "Nadaljuj na prostor"],
  ["Prostor", "Opišite svoj prostor", "Mere nam pomagajo pri načrtovanju. Obvezna polja so označena z *.", "Preglej konfiguracijo"],
  ["Povpraševanje", "Pošljite povpraševanje", "Preverite izbiro in vnesite kontaktne podatke. Ponudbo vam pripravimo po meri in pošljemo po e-pošti. * Obvezno polje.", "Pošlji povpraševanje"],
  ["", "Hvala za povpraševanje!", "", "Konfiguriraj nov kamin"],
];
const $ = selector => document.querySelector(selector);
const form = $("#config");
const image = $("#preview");
const dialog = $("dialog");
const next = $(".primary");
const choices = $("#choices");
const notice = $("#notice");
let step = 0;
const linked = parsePreview(new URLSearchParams(location.search).get("izris"));
let config = linked ?? defaults;
const surface = $("#surface");
let pending = false;

$("#upload").hidden = !attachmentsEnabled;
form.elements.attachment.disabled = !attachmentsEnabled;

function renderProgress() {
  $("nav").replaceChildren(...steps.slice(0, 5).map(([name], index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.disabled = index >= step || step === 5;
    button.innerHTML = "<b>" + (index < step ? "✓" : index + 1) + "</b><span>" + name + "</span>";
    if (index === step) button.setAttribute("aria-current", "step");
    if (index < step) button.className = "completed";
    button.addEventListener("click", () => go(index));
    return button;
  }));
}

function group(key, legend) {
  const box = document.createElement("fieldset");
  box.className = "options " + key;
  box.innerHTML = "<legend>" + legend + "</legend>";
  for (const value of available(config, key)) {
    const [name, detail] = options[key][value];
    const description = key === "tone" ? null : detail;
    const label = document.createElement("label");
    const thumb = key === "type" ? value + "-osnovna" : config.type + "-" + value;
    label.innerHTML = `
      <input type="radio" name="${key}" value="${value}" ${config[key] === value ? "checked" : ""} />
      ${key === "material" ? '<canvas width="200" height="88" aria-hidden="true"></canvas>' : ""}
      ${key === "tone" ? '<b style="background:' + detail + '" aria-hidden="true"></b>' : ""}
      ${description ? `<img alt="" src="/predogledi/${thumb}-mini.webp" />` : ""}
      <span><strong>${name}</strong>${description ? "<span>" + description + "</span>" : ""}</span>
      <i aria-hidden="true"></i>`;
    label.querySelector("input").addEventListener("change", () => {
      if (linked && location.search) history.replaceState(null, "", location.pathname);
      config = select(config, key, value);
      renderPreview();
    });
    box.append(label);
  }
  choices.append(box);
}

function renderSurface() {
  surface.hidden = true;
  if (isPlain(config) || !image.complete || !image.naturalWidth) return;
  paintFinish(surface, image, config);
  surface.hidden = false;
}

image.addEventListener("load", renderSurface);

function renderPreview() {
  const values = summary(config);
  if (step === 1) {
    $(".pattern").hidden = config.material !== "keramika";
    $(".pattern").disabled = $(".pattern").hidden;
    for (const canvas of choices.querySelectorAll("canvas")) {
      paintSample(canvas, canvas.parentElement.querySelector("input").value, config);
    }
  }
  $("#model").textContent = values["Tip kamina"];
  $("#finish").textContent = [values.Oblika, values["Čelna obloga"], values.Odtenek].join(" · ");
  if (image.getAttribute("src") !== preview(config)) {
    surface.hidden = true;
    $("#image-error").hidden = true;
    image.src = preview(config);
  } else renderSurface();
  image.alt = Object.values(values).join(", ");
  if (step >= 4) Object.assign(values, roomSummary(readFields(form)));
  const list = $("dl");
  list.replaceChildren();
  for (const [label, value] of Object.entries(values)) {
    const term = document.createElement("dt");
    const detail = document.createElement("dd");
    term.textContent = label;
    detail.textContent = value;
    list.append(term, detail);
  }
}

function toggleDimensions() {
  const disabled = form.elements.unknown.checked;
  $("#dimensions").disabled = disabled;
  $("#dimensions").hidden = disabled;
  $("#dimensions").querySelectorAll("input").forEach(clearError);
}

function go(index) {
  if (pending) return;
  step = index;
  document.body.dataset.step = step;
  const [, title, guide, action] = steps[step];
  $("h1").textContent = title;
  $("#guide").textContent = guide;
  $("#count").textContent = step === 5 ? "Poslano" : "Korak 0" + (step + 1) + " / 05";
  $("#back").hidden = step === 0 || step === 5;
  next.querySelector("span").textContent = action;
  $("#room").hidden = step !== 3;
  $("#inquiry").hidden = step !== 4;
  notice.hidden = true;
  choices.replaceChildren();
  if (step === 0) group("type", "Tip kamina");
  if (step === 1) {
    if (config.type === "tristranski") $("#guide").textContent = "Tristranski kamin je na voljo v osnovni izvedbi s standardnim vstavkom.";
    if (config.type !== "tristranski") group("shape", "Oblika kamina");
    group("material", "Material čelne obloge");
    group("tone", "Odtenek");
    group("pattern", "Postavitev ploščic");
    const hint = document.createElement("p");
    hint.className = "samples-note";
    hint.textContent = "Vzorec je informativen. Končni odtenek in izvedbo potrdimo ob svetovanju.";
    choices.append(hint);
  }
  if (step === 2) {
    group("vents", "Zračniki");
    group("wood", "Prostor za drva");
  }
  if (step === 5) $("#guide").textContent = "Vašo izbiro smo prejeli. Odgovor vam bomo poslali na " + form.elements.epasta.value + ".";
  $("#summary").open = step >= 4;
  renderProgress();
  renderPreview();
  if (index !== 0 || document.activeElement !== document.body) $("h1").focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

function showDraft(request, message) {
  const link = document.createElement("a");
  link.textContent = "Odpri osnutek e-pošte";
  link.href = request.draft;
  notice.replaceChildren(message + " ", link);
  notice.hidden = false;
}

async function submitInquiry() {
  if (!validate($("#room"))) {
    go(3);
    return validate($("#room"));
  }
  if (!validate($("#inquiry")) || form.elements.botcheck.checked) return;
  const request = inquiry(config, readFields(form));
  pending = true;
  notice.hidden = true;
  $("main").inert = true;
  next.disabled = true;
  next.querySelector("span").textContent = "Pošiljam …";
  let sent = false;
  try {
    sent = await send(request);
    if (!sent) showDraft(request, "Pošiljanje dokončajte v svojem e-poštnem programu.");
  } catch {
    showDraft(request, "Oddaje ni bilo mogoče potrditi. Poskusite znova ali pošljite e-pošto." +
      (request.file ? " V osnutek ročno dodajte prilogo." : ""));
  } finally {
    pending = false;
    $("main").inert = false;
    next.disabled = false;
    next.querySelector("span").textContent = steps[4][3];
  }
  if (sent) go(5);
  else notice.focus();
}

form.addEventListener("submit", event => {
  event.preventDefault();
  if (pending) return;
  if (step === 3 && !validate($("#room"))) return;
  if (step === 4) return submitInquiry();
  if (step === 5) {
    config = defaults;
    if (linked) history.replaceState(null, "", location.pathname);
    form.reset();
    toggleDimensions();
    return go(0);
  }
  go(step + 1);
});
form.addEventListener("input", event => clearError(event.target));
form.elements.unknown.addEventListener("change", toggleDimensions);
$("#back").addEventListener("click", () => go(step - 1));
image.addEventListener("error", () => { $("#image-error").hidden = false; });
$("#image-error button").addEventListener("click", () => {
  $("#image-error").hidden = true;
  image.src = preview(config);
});
$(".scene .expand").addEventListener("click", () => {
  $("dialog img").src = surface.hidden ? image.src : surface.toDataURL("image/png");
  $("dialog img").alt = image.alt;
  dialog.showModal();
});
dialog.addEventListener("click", () => dialog.close());
go(linked ? 1 : 0);
if (linked) $("#summary").open = true;
