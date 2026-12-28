"use strict";

const find = selector => document.querySelector(selector);
const all = selector => document.querySelectorAll(selector);
const pad = value => String(value).padStart(2, "0");
const shots = [
  ["canal", "Parque Aurora · Nível da água", "Drone virtual sobre ruas alagadas no experimento de nível de água"],
  ["antony", "Fazenda Ipê · Missão com Antony", "Drone sobrevoando silos ao lado do painel de planejamento do voo"],
  ["estudio", "Estúdio de mundos · Vila Encosta", "Editor de maquetes com catálogo de peças e casas em patamares"],
  ["parque", "Parque Aurora · Sensores urbanos", "Bairro em 3D com canal, praça central e sete pontos de monitoramento"],
  ["ipe", "Fazenda Ipê · Monitoramento rural", "Maquete rural com lavouras, açude e medições de umidade do solo"],
  ["vila", "Vila Encosta · Chuva e solo", "Casas na encosta com dados de chuva e umidade em diferentes alturas"],
  ["piloto", "Pilotagem · Vista em primeira pessoa", "Painel de voo com mapa, bússola, velocidade e altitude sobre a cidade"]
];
const gallery = find("#gallery");
const menu = find("#menu");
const menuButton = find(".mobile");
const preview = find("#preview");
let currentShot = 0;

function setMenu(open) {
  menu.classList.toggle("open", open);
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
}
menuButton.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
document.addEventListener("click", e => {
  if (!menuButton.contains(e.target)) setMenu(false);
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && menu.classList.contains("open")) {
    setMenu(false);
    menuButton.focus();
  }
});
find(".top").addEventListener("focusout", e => {
  if (!e.currentTarget.contains(e.relatedTarget)) setMenu(false);
});

function renderImage(image, index) {
  const [file, , description] = shots[index];
  image.alt = description;
  image.src = "voo/" + file + ".webp";
}
function showShot(index) {
  currentShot = (index + shots.length) % shots.length;
  renderImage(find("#shot"), currentShot);
  find("#numero").textContent = pad(currentShot + 1) + " / " + pad(shots.length);
  find("#titulo").textContent = shots[currentShot][1];
}
all("[data-shot]").forEach(button => {
  button.addEventListener("click", () => {
    if (menu.classList.contains("open")) {
      setMenu(false);
      menuButton.focus();
    }
    showShot(Number(button.dataset.shot));
    gallery.showModal();
  });
});
all("[data-step]").forEach(button => {
  button.addEventListener("click", () => showShot(currentShot + Number(button.dataset.step)));
});
gallery.addEventListener("keydown", e => {
  if (e.key === "ArrowRight") showShot(currentShot + 1);
  if (e.key === "ArrowLeft") showShot(currentShot - 1);
});
all('button[aria-controls="info"]').forEach(button => {
  button.addEventListener("click", () => find("#info").showModal());
});
all("dialog").forEach(dialog => {
  dialog.querySelector("[data-close]").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", e => {
    if (e.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) dialog.close();
  });
});
all(".features details").forEach(feature => {
  feature.addEventListener("toggle", () => {
    if (!feature.open) return;
    const index = Number(feature.dataset.image);
    renderImage(preview.querySelector("img"), index);
    preview.dataset.shot = String(index);
  });
});

// Os destaques mudam apenas quando o visitante usa os controles.
const heading = find("h1");
const summary = find("#resumo");
const badge = find(".badge");
const openImage = find(".actions .secondary");
const primaryAction = find(".actions .primary");
const mainBadge = badge.textContent;
const scenes = [
  ["franco-miniatura", "Gêmeo digital", "urbano", summary.textContent, 0],
  ["cidade", "Parque", "Aurora", "Sobrevoe o centro do bairro e veja o que acontece nas ruas quando o nível da água no canal aumenta.", 3],
  ["fazenda", "Fazenda", "Ipê", "Planeje um voo sobre os silos e descubra em qual parte da fazenda o solo está mais seco.", 4],
  ["encosta", "Vila", "Encosta", "Acompanhe a chuva e compare a umidade do solo no alto e na base de uma encosta com cinco patamares.", 5]
];
let currentScene = 0;
function moveScene(step) {
  currentScene = (currentScene + step + scenes.length) % scenes.length;
  const [image, line1, line2, description, shot] = scenes[currentScene];
  find(".hero").classList.toggle("scene", currentScene !== 0);
  find("#fundo").src = "voo/" + image + ".webp";
  badge.textContent = currentScene ? "Foto de referência" : mainBadge;
  primaryAction.href = currentScene > 1 ? "#projeto" : "#iot";
  primaryAction.firstChild.textContent = currentScene > 1 ? "Ver simulador " : "Explorar o bairro ";
  heading.replaceChildren(line1, document.createElement("br"), line2, heading.querySelector("span"));
  summary.textContent = description;
  openImage.dataset.shot = String(shot);
  openImage.lastChild.textContent = currentScene ? " Ver maquete" : " Ver galeria";
  find("#atual").textContent = pad(currentScene + 1);
  find(".track").style.setProperty("--progress", (currentScene + 1) * 100 / scenes.length + "%");
}
all("[data-change]").forEach(button => {
  button.addEventListener("click", () => moveScene(Number(button.dataset.change)));
});
find(".hero-bottom .pager").addEventListener("keydown", e => {
  if (e.key === "ArrowRight") moveScene(1);
  if (e.key === "ArrowLeft") moveScene(-1);
});
all('a[href="#inicio"]').forEach(link => link.addEventListener("click", () => moveScene(-currentScene)));

// Série didática do Parque Aurora. Cada coluna representa 30 minutos, de 14h a 20h.
const points = {
  rain:  { name: "Estação norte", label: "Intensidade da chuva", unit: "mm/h", values: [0, 2, 6, 12, 28, 0, 0, 0, 0, 0, 0, 0, 0] },
  water: { name: "Canal da praça", label: "Nível da água", unit: "cm", values: [12, 12, 14, 17, 23, 34, 42, 39, 34, 26, 21, 17, 15] },
  road:  { name: "Avenida sul", label: "Fluxo de veículos", unit: "veíc/min", values: [28, 33, 35, 32, 20, 36, 54, 71, 82, 65, 49, 38, 30] },
  lamp:  { name: "Poste da alameda", label: "Potência da lâmpada", unit: "W", values: [0, 0, 0, 0, 0, 0, 0, 0, 28, 55, 55, 55, 55] }
};
const pins = all(".pin");
const hour = find("#hour");
const play = find("#play");
const last = Number(hour.max);
const timeLabel = index => (14 + Math.floor(index / 2)) + (index % 2 ? "h30" : "h00");
let selected = "water";
let clockTimer = null;

function renderTwin() {
  const index = hour.valueAsNumber;
  const time = timeLabel(index);
  find("#time").textContent = time;
  hour.setAttribute("aria-valuetext", time);
  hour.style.setProperty("--value", index * 100 / last + "%");
  find(".twin").dataset.sky = index < 8 ? "day" : index === 8 ? "dusk" : "night";
  for (const pin of pins) {
    const key = pin.dataset.point;
    const point = points[key];
    const reading = point.values[index] + " " + point.unit;
    pin.querySelector("span").textContent = reading;
    pin.setAttribute("aria-label", point.name + ", " + point.label + ", " + reading);
    pin.setAttribute("aria-pressed", String(selected === key));
  }
  const {name, label, values, unit} = points[selected];
  find("#point-title").textContent = name;
  find("#point-label").textContent = label;
  find("#point-value").textContent = values[index] + " " + unit;
  const peak = Math.max(...values);
  const samples = values.map((v,i) => [6 + i * 252 / last, 76 - v * 64 / peak]);
  const line = "M" + samples.map(p => p.join(",")).join(" L");
  find("#area").setAttribute("d", line + " L258 76 H6 Z");
  find("#series").setAttribute("d", line);
  const [x,y] = samples[index];
  find("#position").setAttribute("d", "M" + x + " 10 V76");
  find("#sample").setAttribute("cx", x);
  find("#sample").setAttribute("cy", y);
  find(".history").setAttribute("aria-label", label + " de 14h a 20h. " +
    values.map((v,i) => timeLabel(i) + ", " + v + " " + unit).join(". "));
}
function pauseTwin() {
  clearInterval(clockTimer);
  clockTimer = null;
  play.setAttribute("aria-label", "Reproduzir simulação");
  play.querySelector("path").setAttribute("d", "M7 4l13 8-13 8z");
}
function advanceTwin() {
  hour.value = (hour.valueAsNumber + 1) % (last + 1);
  renderTwin();
  if (hour.valueAsNumber === last) pauseTwin();
}
play.addEventListener("click", () => {
  if (clockTimer !== null) return pauseTwin();
  play.setAttribute("aria-label", "Pausar simulação");
  play.querySelector("path").setAttribute("d", "M6 5h4v14H6z M14 5h4v14h-4z");
  clockTimer = setInterval(advanceTwin, 1700);
  advanceTwin();
});
hour.addEventListener("input", () => { pauseTwin(); renderTwin(); });
pins.forEach(pin => pin.addEventListener("click", () => {
  selected = pin.dataset.point;
  renderTwin();
}));
document.addEventListener("visibilitychange", () => { if (document.hidden) pauseTwin(); });
window.addEventListener("pageshow", renderTwin);
renderTwin();

const views = all(".board-views button");
views.forEach(button => {
  button.addEventListener("click", () => {
    const mode = button.dataset.view;
    const model = find("#butterfly");
    model.src = "voo/borboleta-" + mode + ".webp";
    model.alt = mode === "montada"
      ? "Caixa montada com a placa Borboleta como tampa"
      : "Placa Borboleta com trilhas de cobre, suspensa sobre os quatro apoios da caixa";
    views.forEach(item => item.setAttribute("aria-pressed", String(item === button)));
  });
});
