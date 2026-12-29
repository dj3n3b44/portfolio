// Script commun à fr.html et en.html (la langue est lue dans <html lang="...">)
const lang = document.documentElement.lang === "en" ? "en" : "fr";

const messages = {
  fr: { success: "Message envoyé avec succès !", error: "Erreur, veuillez réessayer." },
  en: { success: "Message sent successfully!", error: "Error, please try again." }
};

const texts = {
  fr: {
    filterLabel: "Filtrer les projets",
    filters: { all: "Tous", data: "Données", web: "Web", autre: "Jeu, réseau et robotique" },
    usedIn: "utilisé dans",
    projects: ["projet", "projets"],
    zoom: "Agrandir l'image",
    close: "Fermer",
    previous: "Image précédente",
    next: "Image suivante",
    hello: "Bonjour, je suis Djeneba. Que voulez-vous savoir ?",
    copy: "Copier l'e-mail",
    copied: "E-mail copié",
    mapTitle: "Tout est relié",
    mapIntro: "Mes projets, et les outils utilisés pour chacun. Choisissez un élément pour voir ses liens.",
    mapHint: "Cliquez sur un projet ou un outil, ou attrapez-le pour le déplacer.",
    mapHintTouch: "Touchez un projet ou un outil.",
    madeWith: "Fait avec ",
    see: "Voir le projet",
    center: "Au centre, c'est moi. Autour, mes 8 projets.",
    alone: "un outil que j'utilise aussi.",
    ready: "Message tout prêt :",
    templates: [
      ["Proposer un stage", "Proposition de stage", "Bonjour Djeneba,\n\nVotre profil nous intéresse pour un stage à partir de mars 2027.\n\nEntreprise : \nMission : \nLieu : \n\nCordialement,"],
      ["Proposer un entretien", "Proposition d'entretien", "Bonjour Djeneba,\n\nNous aimerions échanger avec vous lors d'un entretien.\n\nDate proposée : \nVisio ou sur place : \n\nCordialement,"]
    ],
    days: function(n) { return n === 1 ? "(demain)" : "(dans " + n + " jours)"; }
  },
  en: {
    filterLabel: "Filter projects",
    filters: { all: "All", data: "Data", web: "Web", autre: "Game, network and robotics" },
    usedIn: "used in",
    projects: ["project", "projects"],
    zoom: "Enlarge image",
    close: "Close",
    previous: "Previous image",
    next: "Next image",
    hello: "Hi, I'm Djeneba. What would you like to know?",
    copy: "Copy email",
    copied: "Email copied",
    mapTitle: "It is all connected",
    mapIntro: "My projects, and the tools behind each one. Pick anything to see its links.",
    mapHint: "Click a project or a tool, or grab it to move it around.",
    mapHintTouch: "Tap a project or a tool.",
    madeWith: "Made with ",
    see: "See the project",
    center: "That is me in the middle, with my 8 projects around.",
    alone: "another tool I use.",
    ready: "Ready-made message:",
    templates: [
      ["Offer an internship", "Internship offer", "Hello Djeneba,\n\nWe are interested in your profile for an internship from March 2027.\n\nCompany: \nRole: \nLocation: \n\nBest regards,"],
      ["Suggest an interview", "Interview invitation", "Hello Djeneba,\n\nWe would like to meet you for an interview.\n\nSuggested date: \nVideo call or on site: \n\nBest regards,"]
    ],
    days: function(n) { return n === 1 ? "(tomorrow)" : "(in " + n + " days)"; }
  }
}[lang];

const calm = window.matchMedia("(prefers-reduced-motion: reduce)");

function create(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}

function createButton(className, text) {
  const button = create("button", className, text);
  button.type = "button";
  return button;
}

// Nombre de jours avant le début du stage
const now = new Date();
const daysLeft = Math.round((Date.UTC(2027, 2, 8) - Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / 86400000);
if (daysLeft > 0) {
  document.getElementById("countdown").textContent = texts.days(daysLeft);
}

// Le portrait suit légèrement la souris
const hero = document.querySelector(".hero");
const heroVisual = document.querySelector(".hero-visual");
if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
  hero.addEventListener("pointermove", function(event) {
    if (calm.matches) return;
    const box = hero.getBoundingClientRect();
    heroVisual.style.setProperty("--x", ((event.clientX - box.left) / box.width - 0.5).toFixed(3));
    heroVisual.style.setProperty("--y", ((event.clientY - box.top) / box.height - 0.5).toFixed(3));
  });
  hero.addEventListener("pointerleave", function() {
    heroVisual.style.setProperty("--x", 0);
    heroVisual.style.setProperty("--y", 0);
  });
}

// Filtres des projets
const cards = Array.from(document.querySelectorAll("[data-type]"));
const projects = cards[0].closest("section");
const featuredList = projects.querySelector(".featured-list");
const otherTitle = projects.querySelector(".subsection-title");
const filterBar = create("div", "filters");
filterBar.setAttribute("role", "group");
filterBar.setAttribute("aria-label", texts.filterLabel);

function hasType(card, type) {
  return type === "all" || card.dataset.type.split(" ").includes(type);
}

function applyFilter(type) {
  cards.forEach(function(card) { card.hidden = !hasType(card, type); });
  otherTitle.hidden = type !== "all";
  featuredList.hidden = !cards.some(function(card) { return !card.hidden && card.matches(".featured-card"); });
  projects.classList.toggle("filtered", type !== "all");
  filterBar.querySelectorAll("button").forEach(function(button) {
    button.setAttribute("aria-pressed", button.dataset.filter === type);
  });
}

cards.forEach(function(card, index) { card.style.viewTransitionName = "projet-" + index; });
Object.keys(texts.filters).forEach(function(type) {
  const button = createButton("filter", texts.filters[type]);
  button.dataset.filter = type;
  button.append(create("span", "filter-count", String(cards.filter(function(card) { return hasType(card, type); }).length)));
  button.addEventListener("click", function() {
    if (document.startViewTransition && !calm.matches) {
      document.startViewTransition(function() { applyFilter(type); });
    } else {
      applyFilter(type);
    }
  });
  filterBar.append(button);
});
featuredList.before(filterBar);
applyFilter("all");

// Compétences : un clic sur un logo affiche les projets où il a servi
const skillPanel = create("div", "skill-panel");
skillPanel.id = "skill-panel";
skillPanel.setAttribute("aria-live", "polite");
let openSkill = null;

function showProject(card) {
  applyFilter("all");
  card.scrollIntoView({ block: "center", behavior: calm.matches ? "auto" : "smooth" });
  card.classList.remove("highlight");
  void card.offsetWidth; // relance l'animation si on reclique
  card.classList.add("highlight");
  card.tabIndex = -1;
  card.focus({ preventScroll: true });
}

// Un lien vers un projet l'affiche même si un filtre le masque
function openProjectLink(event) {
  event.preventDefault();
  showProject(document.querySelector(event.currentTarget.getAttribute("href")));
}
document.querySelectorAll("a[href^='#carte-']").forEach(function(link) {
  link.addEventListener("click", openProjectLink);
});

function closeSkill() {
  if (openSkill) openSkill.setAttribute("aria-expanded", "false");
  openSkill = null;
  skillPanel.remove();
}

document.querySelectorAll(".skill-item").forEach(function(item) {
  const name = item.textContent.trim();
  const used = cards.filter(function(card) { return card.dataset.skills.split("|").includes(name); });
  if (!used.length) return;

  const button = createButton("skill-item skill-button");
  button.append(...item.childNodes);
  button.setAttribute("aria-expanded", "false");
  button.setAttribute("aria-controls", "skill-panel");
  item.replaceWith(button);

  button.addEventListener("click", function() {
    const wasOpen = openSkill === button;
    closeSkill();
    if (wasOpen) return;
    openSkill = button;
    button.setAttribute("aria-expanded", "true");
    const list = create("div", "skill-projects");
    used.forEach(function(card) {
      const link = createButton("skill-project");
      const thumbnail = create("img");
      thumbnail.src = card.querySelector("img").src;
      thumbnail.alt = "";
      link.append(thumbnail, create("span", "", card.querySelector("h3").textContent));
      link.addEventListener("click", function() { showProject(card); });
      list.append(link);
    });
    const title = create("p", "skill-panel-title", name + " : " + texts.usedIn + " " + used.length + " " + texts.projects[used.length > 1 ? 1 : 0]);
    if (lang === "en") title.textContent = title.textContent.replace(" :", ":");
    skillPanel.replaceChildren(title, list);
    button.closest(".skill-group").append(skillPanel);
  });
});

// Constellation : moi au centre, mes projets autour, reliés aux outils utilisés
if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) texts.mapHint = texts.mapHintTouch;
const map = create("div", "map");
const mapInfo = create("div", "map-info");
mapInfo.setAttribute("aria-live", "polite");
const lines = document.createElementNS("http://www.w3.org/2000/svg", "svg");
lines.setAttribute("aria-hidden", "true");
map.append(lines);

const nodes = [];
const links = [];
let selected = null;

function addNode(kind, name, image, card) {
  const element = createButton("node node-" + kind);
  const picture = create("img");
  picture.src = image.src;
  picture.alt = "";
  picture.draggable = false;
  element.append(picture, create("span", "", name));
  const node = { kind: kind, name: name, card: card, element: element, x: 0, y: 0, vx: 0, vy: 0, near: new Set() };
  nodes.push(node);
  map.append(element);
  return node;
}

function addLink(a, b) {
  const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
  lines.append(line);
  links.push({ a: a, b: b, line: line });
  a.near.add(b);
  b.near.add(a);
}

const me = addNode("me", "Djeneba", document.querySelector(".avatar"));
const projectNodes = cards.map(function(card) {
  const node = addNode("project", card.dataset.short, card.querySelector("img"), card);
  addLink(me, node);
  return node;
});
document.querySelectorAll(".skill-item").forEach(function(item) {
  const name = item.textContent.trim();
  const node = addNode("skill", name, item.querySelector("img"));
  projectNodes.forEach(function(project) {
    if (project.card.dataset.skills.split("|").includes(name)) addLink(project, node);
  });
});

function showLinks(node) {
  map.classList.toggle("has-focus", Boolean(node));
  nodes.forEach(function(other) {
    other.element.classList.toggle("lit", Boolean(node) && (other === node || node.near.has(other)));
  });
  links.forEach(function(link) {
    link.line.classList.toggle("lit", link.a === node || link.b === node);
  });
}

function selectNode(node) {
  selected = selected === node ? null : node;
  nodes.forEach(function(other) { other.element.setAttribute("aria-pressed", other === selected); });
  showLinks(selected);
  const text = create("p");
  if (!selected) {
    text.textContent = texts.mapHint;
    mapInfo.replaceChildren(text);
  } else if (node.kind === "me") {
    text.textContent = texts.center;
    mapInfo.replaceChildren(text);
  } else if (node.kind === "project") {
    const tools = Array.from(node.near).filter(function(other) { return other.kind === "skill"; }).map(function(other) { return other.name; });
    text.append(create("strong", "", node.card.querySelector("h3").textContent));
    if (tools.length) text.append(create("span", "", texts.madeWith + tools.join(", ")));
    const button = createButton("btn btn-primary", texts.see);
    button.addEventListener("click", function() { showProject(node.card); });
    mapInfo.replaceChildren(text, button);
  } else {
    const used = Array.from(node.near);
    text.append(create("strong", "", node.name));
    text.append(create("span", "", used.length
      ? texts.usedIn.charAt(0).toUpperCase() + texts.usedIn.slice(1) + " " + used.length + " " + texts.projects[used.length > 1 ? 1 : 0] + (lang === "en" ? ": " : " : ") + used.map(function(other) { return other.name; }).join(", ")
      : texts.alone.charAt(0).toUpperCase() + texts.alone.slice(1)));
    mapInfo.replaceChildren(text);
  }
}

// Place de chaque élément, en % de la largeur et de la hauteur (projets : dans l'ordre de la page)
const places = {
  wide: {
    me: [50, 49],
    projects: [[30, 19], [73, 19], [50, 14], [30, 78], [84, 50], [68, 81], [17, 47], [50, 87]],
    "Google Apps Script": [15, 8], "JavaScript": [6, 26], "HTML": [31, 45], "CSS": [40, 32],
    "PHP": [60, 31], "SQL": [66, 49], "Python": [90, 8], "Qlik Analytics": [91, 27],
    "GitHub": [37, 62], "Java": [14, 70], "JavaFX": [10, 90], "Git": [22, 94], "IntelliJ IDEA": [38, 94],
    "Ubuntu": [81, 92], "Windows": [4, 56], "C": [94, 71], "VS Code": [94, 92]
  },
  narrow: {
    me: [50, 48],
    projects: [[25, 17], [75, 17], [51, 34], [24, 70], [84, 42], [78, 66], [15, 42], [50, 63]],
    "Google Apps Script": [14, 6], "JavaScript": [9, 29], "HTML": [30, 30], "CSS": [50, 22],
    "PHP": [77, 54], "SQL": [74, 31], "Python": [60, 6], "Qlik Analytics": [86, 6],
    "GitHub": [25, 55], "Java": [8, 60], "JavaFX": [9, 81], "Git": [27, 84], "IntelliJ IDEA": [49, 77],
    "Ubuntu": [73, 80], "Windows": [84, 94], "C": [16, 94], "VS Code": [50, 94]
  }
};

// Petit moteur physique : chaque élément est accroché à sa place par un élastique
let width = 0;
let height = 0;
let heat = 0;
let grabbed = null;

function step() {
  nodes.forEach(function(node) {
    node.vx += (node.homeX - node.x) * 0.045;
    node.vy += (node.homeY - node.y) * 0.045;
    if (grabbed && grabbed !== node) {
      if (grabbed.near.has(node)) { // les éléments reliés suivent
        node.vx += (grabbed.x - grabbed.homeX) * 0.018;
        node.vy += (grabbed.y - grabbed.homeY) * 0.018;
      }
      const dx = node.x - grabbed.x;
      const dy = node.y - grabbed.y;
      const distance = Math.hypot(dx, dy) || 1;
      const room = (node.w + grabbed.w + node.h + grabbed.h) / 2 + 14;
      if (distance < room) { // les autres s'écartent
        node.vx += dx / distance * (room - distance) * 0.12;
        node.vy += dy / distance * (room - distance) * 0.12;
      }
    }
  });
  nodes.forEach(function(node) {
    node.vx *= 0.84;
    node.vy *= 0.84;
    if (node === grabbed) {
      node.x = node.toX;
      node.y = node.toY;
      node.vx = node.vy = 0;
    } else {
      node.x += node.vx;
      node.y += node.vy;
    }
    node.x = Math.min(Math.max(node.x, node.w), width - node.w);
    node.y = Math.min(Math.max(node.y, node.h), height - node.h);
  });
}

function draw(time) {
  nodes.forEach(function(node, index) {
    const float = calm.matches || node === grabbed ? 0 : 4;
    node.drawX = node.x + Math.sin(time / 1700 + index * 1.7) * float;
    node.drawY = node.y + Math.cos(time / 2100 + index * 2.3) * float;
    node.element.style.transform = "translate(" + (node.drawX - node.w).toFixed(1) + "px," + (node.drawY - node.h).toFixed(1) + "px)";
  });
  links.forEach(function(link) {
    link.line.setAttribute("x1", link.a.drawX);
    link.line.setAttribute("y1", link.a.drawY - link.a.lift);
    link.line.setAttribute("x2", link.b.drawX);
    link.line.setAttribute("y2", link.b.drawY - link.b.lift);
  });
}

function layout() {
  width = map.clientWidth;
  height = map.clientHeight;
  const place = width < 800 ? places.narrow : places.wide;
  nodes.forEach(function(node) {
    node.w = node.element.offsetWidth / 2;
    node.h = node.element.offsetHeight / 2;
    // Les liens visent le centre de l'image, pas celui de l'image avec son nom
    node.lift = node.h - node.element.firstChild.offsetHeight / 2;
    const spot = node === me ? place.me : node.card ? place.projects[projectNodes.indexOf(node)] : place[node.name] || [50, 50];
    node.homeX = Math.min(Math.max(spot[0] / 100 * width, node.w), width - node.w);
    node.homeY = Math.min(Math.max(spot[1] / 100 * height, node.h), height - node.h);
    node.x = node.homeX;
    node.y = node.homeY;
    node.vx = node.vy = 0;
  });
  draw(0);
}

let opened = false;
let mapVisible = false;
function animate(time) {
  if (!mapVisible) return;
  if (grabbed || heat > 0) {
    step();
    heat -= 1;
  }
  draw(time);
  if (!calm.matches || grabbed || heat > 0) requestAnimationFrame(animate);
}
function wake() {
  const resting = calm.matches && heat <= 0 && !grabbed;
  heat = 160;
  if (resting && mapVisible) requestAnimationFrame(animate);
}

nodes.forEach(function(node) {
  let start = null;
  let moved = false;
  node.element.setAttribute("aria-pressed", "false");
  node.element.addEventListener("pointerdown", function(event) {
    moved = false;
    if (event.pointerType !== "mouse" || event.button !== 0) return; // au doigt, on garde le défilement
    start = { x: event.clientX, y: event.clientY, nodeX: node.x, nodeY: node.y };
    node.element.setPointerCapture(event.pointerId);
  });
  node.element.addEventListener("pointermove", function(event) {
    if (!start) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (!moved && Math.hypot(dx, dy) < 5) return;
    node.toX = start.nodeX + dx;
    node.toY = start.nodeY + dy;
    if (!moved) {
      moved = true;
      wake();
      grabbed = node;
      showLinks(node);
    }
  });
  function release() {
    if (grabbed === node) {
      grabbed = null;
      heat = 160;
      showLinks(selected);
    }
    start = null;
  }
  node.element.addEventListener("pointerup", release);
  node.element.addEventListener("pointercancel", release);
  node.element.addEventListener("click", function() {
    if (!moved) selectNode(node);
    moved = false;
  });
  node.element.addEventListener("pointerenter", function(event) {
    if (event.pointerType === "mouse" && !grabbed) showLinks(node);
  });
  node.element.addEventListener("pointerleave", function() {
    if (!grabbed) showLinks(selected);
  });
});

const mapSection = create("section", "band-map");
const mapContainer = create("div", "container");
mapInfo.append(create("p", "", texts.mapHint));
mapContainer.append(create("h2", "", texts.mapTitle), create("p", "section-intro", texts.mapIntro), map, mapInfo);
mapSection.append(mapContainer);
projects.before(mapSection);

let knownWidth = 0;
new ResizeObserver(function() {
  if (map.clientWidth === knownWidth) return;
  knownWidth = map.clientWidth;
  layout();
}).observe(map);
document.fonts.ready.then(layout);
new IntersectionObserver(function(entries) {
  const visible = entries[entries.length - 1].isIntersecting;
  if (visible && !mapVisible) {
    mapVisible = true;
    if (!opened && !calm.matches) { // première apparition : tout part du centre
      nodes.forEach(function(node) { node.x = width / 2; node.y = height / 2; });
      heat = 200;
    }
    opened = true;
    requestAnimationFrame(animate);
  }
  mapVisible = visible;
}, { threshold: 0.25 }).observe(map);

// Images des projets en grand, avec passage de l'une à l'autre
const viewer = create("dialog", "viewer");
const viewerImage = create("img");
const viewerTitle = create("p", "viewer-title");
const previousButton = createButton("viewer-button", "\u2190");
const nextButton = createButton("viewer-button", "\u2192");
const closeButton = createButton("viewer-button viewer-close", "\u00d7");
previousButton.setAttribute("aria-label", texts.previous);
nextButton.setAttribute("aria-label", texts.next);
closeButton.setAttribute("aria-label", texts.close);
const viewerBar = create("div", "viewer-bar");
viewerBar.append(previousButton, viewerTitle, nextButton, closeButton);
viewer.append(viewerImage, viewerBar);
document.body.append(viewer);

let viewed = 0;
function view(index) {
  const visible = cards.filter(function(card) { return !card.hidden; });
  viewed = (index + visible.length) % visible.length;
  const image = visible[viewed].querySelector(".zoom img");
  viewerImage.src = image.src;
  viewerImage.alt = image.alt;
  viewerTitle.textContent = visible[viewed].querySelector("h3").textContent;
  previousButton.hidden = nextButton.hidden = visible.length < 2;
}

cards.forEach(function(card) {
  const image = card.querySelector("img");
  const zoom = createButton("zoom");
  zoom.setAttribute("aria-label", texts.zoom + " : " + card.querySelector("h3").textContent);
  image.replaceWith(zoom);
  zoom.append(image);
  zoom.addEventListener("click", function() {
    view(cards.filter(function(other) { return !other.hidden; }).indexOf(card));
    viewer.showModal();
  });
});
previousButton.addEventListener("click", function() { view(viewed - 1); });
nextButton.addEventListener("click", function() { view(viewed + 1); });
closeButton.addEventListener("click", function() { viewer.close(); });
viewer.addEventListener("click", function(event) {
  if (event.target === viewer) viewer.close();
});
viewer.addEventListener("keydown", function(event) {
  if (event.key === "ArrowLeft") view(viewed - 1);
  if (event.key === "ArrowRight") view(viewed + 1);
});

// Discussion : les questions et réponses écrites dans la page deviennent un échange
const questions = document.querySelector(".questions");
const chat = create("div", "chat");
const chatLog = create("div", "chat-log");
const chatChoices = create("div", "chat-choices");
chatLog.setAttribute("role", "log");
chatLog.tabIndex = 0;
chatLog.setAttribute("aria-label", document.querySelector(".questions-intro h2").textContent);

function addMessage(className, ...content) {
  const message = create("div", "message " + className);
  message.append(...content);
  chatLog.append(message);
  chatLog.scrollTo({ top: chatLog.scrollHeight, behavior: calm.matches ? "auto" : "smooth" });
  return message;
}

addMessage("message-answer", create("p", "", texts.hello));
questions.querySelectorAll("dt").forEach(function(question) {
  const answer = question.nextElementSibling;
  const button = createButton("chat-choice", question.textContent);
  button.addEventListener("click", function() {
    if (chat.classList.contains("typing")) return;
    chat.classList.add("typing");
    button.classList.add("asked");
    addMessage("message-question", create("p", "", question.textContent));
    const dots = addMessage("message-answer message-dots", create("i"), create("i"), create("i"));
    dots.setAttribute("aria-hidden", "true");
    setTimeout(function() {
      dots.remove();
      const copy = answer.cloneNode(true);
      const link = copy.querySelector("a[href^='#carte-']");
      if (link) link.addEventListener("click", openProjectLink);
      addMessage("message-answer", ...copy.childNodes);
      chat.classList.remove("typing");
    }, calm.matches ? 0 : 700);
  });
  chatChoices.append(button);
});
const chatFace = document.querySelector(".avatar").cloneNode();
chatFace.alt = "";
chatFace.className = "chat-face";
const chatHead = create("p", "chat-head");
chatHead.append(chatFace, "Djeneba Diallo");
chat.append(chatHead, chatLog);
questions.replaceWith(chat);
document.querySelector(".questions-intro").append(chatChoices);

// Contact : copier l'e-mail et préremplir le message
const form = document.getElementById("contact-form");
const emailLink = document.querySelector(".contact-link[href^='mailto:']");
if (navigator.clipboard) {
  const copyButton = createButton("copy-button", texts.copy);
  copyButton.setAttribute("aria-live", "polite");
  copyButton.addEventListener("click", function() {
    navigator.clipboard.writeText(emailLink.href.replace("mailto:", "")).then(function() {
      copyButton.textContent = texts.copied;
      setTimeout(function() { copyButton.textContent = texts.copy; }, 2500);
    }, function() {});
  });
  emailLink.after(copyButton);
}

const templateBar = create("div", "templates");
templateBar.append(create("p", "", texts.ready));
texts.templates.forEach(function(template) {
  const button = createButton("template", template[0]);
  button.addEventListener("click", function() {
    // Ne remplace jamais un message que la personne a écrit elle-même
    const written = form.elements.message.value;
    const isTemplate = texts.templates.some(function(other) { return other[2] === written; });
    form.elements.subject.value = template[1];
    if (!written || isTemplate) form.elements.message.value = template[2];
    const empty = [form.elements.from_name, form.elements.from_email, form.elements.message].find(function(field) { return !field.value; });
    (empty || form.elements.message).focus();
  });
  templateBar.append(button);
});
form.querySelector("h3").after(templateBar);

// Les petites cartes s'inclinent et s'éclairent sous la souris
if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
  document.querySelectorAll(".project-card").forEach(function(card) {
    card.addEventListener("pointermove", function(event) {
      const box = card.getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width;
      const y = (event.clientY - box.top) / box.height;
      card.style.setProperty("--mx", (x * 100).toFixed(1) + "%");
      card.style.setProperty("--my", (y * 100).toFixed(1) + "%");
      if (calm.matches) return;
      card.style.setProperty("--ry", ((x - 0.5) * 7).toFixed(2) + "deg");
      card.style.setProperty("--rx", ((0.5 - y) * 7).toFixed(2) + "deg");
    });
    card.addEventListener("pointerleave", function() {
      card.style.setProperty("--rx", "0deg");
      card.style.setProperty("--ry", "0deg");
    });
  });
}

// Met en surbrillance le lien du menu correspondant à la section affichée
const navLinks = document.querySelectorAll(".nav-links a[href^='#']");
if ("IntersectionObserver" in window) {
  const sectionObserver = new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
      if (entry.isIntersecting) {
        navLinks.forEach(function(link) {
          link.classList.toggle("active", link.getAttribute("href") === "#" + entry.target.id);
        });
      }
    });
  }, { rootMargin: "-40% 0px -55% 0px" });
  document.querySelectorAll("main section[id]").forEach(function(section) {
    sectionObserver.observe(section);
  });
}

// Envoi du formulaire de contact via EmailJS
if (window.emailjs) {
  emailjs.init({ publicKey: "tiZ7Bjr5dRrHuvgAz" });
}

document.getElementById("contact-form").addEventListener("submit", function(event) {
  event.preventDefault();
  const status = document.getElementById("message-status");

  if (!window.emailjs) {
    status.textContent = messages[lang].error;
    status.className = "status-error";
    return;
  }

  emailjs.sendForm("service_aofsma8", "template_gntcfms", this).then(
    function() {
      status.textContent = messages[lang].success;
      status.className = "status-success";
    },
    function(error) {
      status.textContent = messages[lang].error;
      status.className = "status-error";
      console.error(error);
    }
  );
});
