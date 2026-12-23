const $ = (selector) => document.querySelector(selector);
const nav = $("nav"),
  menu = $("#menu");
function toggleNav(open) {
  nav.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", String(open));
}
menu.onclick = () => toggleNav(!nav.classList.contains("open"));
nav.onclick = () => toggleNav(false);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") toggleNav(false);
});
const links = Array.from(nav.querySelectorAll("a"));
function highlight() {
  let active = links[0];
  for (const link of links) {
    const section = $(link.hash);
    if (section.getBoundingClientRect().top < innerHeight * 0.35) active = link;
  }
  if (
    active.hash === "#skills" &&
    location.hash === "#education" &&
    $("#education").getBoundingClientRect().top ===
      $("#skills").getBoundingClientRect().top
  )
    active = nav.querySelector('[href="#education"]');
  if ($("#contact").getBoundingClientRect().top < innerHeight * 0.55)
    active = null;
  for (const link of links) link.classList.toggle("active", link === active);
}
addEventListener("scroll", highlight, { passive: true });
addEventListener("resize", highlight);
addEventListener("hashchange", highlight);
highlight();
// Repeat the strip so it loops on wider displays.
const strip = $(".tape div");
strip.innerHTML += strip.innerHTML;
const photos = [
  ["portrait", "Shirsti in a floral kurta", "62% center"],
  ["pink", "Shirsti wearing pink", "50% 37%"],
  ["red", "Shirsti outdoors", "50% 12%"],
];
let current = 0;
function showPhoto(step) {
  current = (current + step + photos.length) % photos.length;
  const [file, caption, position] = photos[current];
  const photo = $(".photo img");
  photo.src = "assets/" + file + ".jpg";
  photo.alt = caption;
  photo.style.objectPosition = position;
  $(".gallery span").textContent = "0" + (current + 1) + " / 03";
}
document
  .querySelectorAll(".gallery button")
  .forEach((button, i) => (button.onclick = () => showPhoto(i ? 1 : -1)));
const filters = document.querySelectorAll(".filters button");
filters.forEach(
  (button) =>
    (button.onclick = () => {
      const type = button.dataset.filter;
      filters.forEach((b) =>
        b.setAttribute("aria-pressed", String(b === button)),
      );
      document
        .querySelectorAll(".work a")
        .forEach(
          (project) =>
            (project.hidden = type !== "all" && project.dataset.type !== type),
        );
    }),
);
$("#copy").onclick = async () => {
  const email = $(".email a");
  try {
    await navigator.clipboard.writeText(email.textContent);
    $("#notice").textContent = "Email copied.";
  } catch {
    const selection = getSelection(),
      range = document.createRange();
    range.selectNodeContents(email);
    selection.removeAllRanges();
    selection.addRange(range);
    $("#notice").textContent = "Email selected. Use Copy to save it.";
  }
};
// Draw a flower with two families of rotated ellipses.
const sample = $("#sample").getContext("2d");
sample.translate(340, 245);
sample.globalCompositeOperation = "lighter";
for (let j = 0; j < 2; j++) {
  sample.strokeStyle = sample.shadowColor = j ? "#1443fc" : "#ff067d";
  sample.shadowBlur = 8;
  sample.lineWidth = 1.6;
  for (let i = 0; i < 24; i++) {
    sample.rotate(Math.PI / 12);
    sample.beginPath();
    sample.ellipse(
      90,
      0,
      j ? 99 : 135,
      j ? 39 : 55,
      j ? -0.8 : 0.52,
      0,
      Math.PI * 2,
    );
    sample.stroke();
  }
}
const studio = $("dialog"),
  canvas = $("#canvas"),
  ctx = canvas.getContext("2d");
document
  .querySelectorAll("[data-studio]")
  .forEach((button) => (button.onclick = () => studio.showModal()));
$("#close").onclick = () => studio.close();
const colours = {
  Pink: "#ff208f",
  Blue: "#3672ff",
  Cyan: "#2efafa",
  Violet: "#b05bff",
  Peach: "#ff9251",
  White: "#ffffff",
};
let ink = colours.Pink;
for (const [name, hex] of Object.entries(colours)) {
  const button = document.createElement("button");
  button.title = name;
  button.setAttribute("aria-label", name);
  button.style.background = hex;
  button.setAttribute("aria-pressed", String(ink === hex));
  button.onclick = () => {
    ink = hex;
    for (const swatch of $("#palette").children)
      swatch.setAttribute("aria-pressed", String(swatch === button));
  };
  $("#palette").append(button);
}
// Keep the last eight canvas states for undo, including before clearing.
const snapshots = [];
function remember() {
  if (snapshots.length >= 8) snapshots.shift();
  snapshots.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
  $("#undo").disabled = false;
}
function clearPage() {
  ctx.fillStyle = "#06060d";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}
clearPage();
$("#undo").onclick = () => {
  if (snapshots.length) ctx.putImageData(snapshots.pop(), 0, 0);
  $("#undo").disabled = !snapshots.length;
};
$("#clear").onclick = () => {
  remember();
  clearPage();
};
$("#save").onclick = () => ($("#save").href = canvas.toDataURL("image/png"));
let previous;
function point(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) * canvas.width) / rect.width - 600,
    y: ((event.clientY - rect.top) * canvas.height) / rect.height - 400,
  };
}
function stroke(event) {
  const next = point(event),
    copies = Number($("select").value);
  const size = Number($("input").value);
  ctx.save();
  ctx.translate(600, 400);
  ctx.lineCap = "round";
  for (let i = 0; i < copies; i++) {
    ctx.save();
    if (copies === 2 && i === 1) ctx.scale(-1, 1);
    else ctx.rotate((i * Math.PI * 2) / copies);
    ctx.beginPath();
    ctx.moveTo(previous.x, previous.y);
    ctx.lineTo(next.x, next.y);
    ctx.strokeStyle = ink;
    ctx.lineWidth = size;
    ctx.shadowColor = ink;
    ctx.shadowBlur = 14;
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.lineWidth = size * 0.33;
    ctx.strokeStyle = "#ffffffbc";
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
  previous = next;
}
canvas.onpointerdown = (event) => {
  if (!event.isPrimary || event.button !== 0) return;
  remember();
  canvas.setPointerCapture(event.pointerId);
  previous = point(event);
  stroke(event);
};
canvas.onpointermove = (event) => {
  if (event.isPrimary && canvas.hasPointerCapture(event.pointerId) && previous)
    stroke(event);
};
canvas.onlostpointercapture = () => (previous = null);
