const menu = document.querySelector("#menu");
const nav = document.querySelector("nav");
function toggleMenu(open) {
  nav.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", String(open));
}
menu.onclick = () => toggleMenu(!nav.classList.contains("open"));
nav.onclick = () => toggleMenu(false);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") toggleMenu(false);
});
const courses = [
  [
    "B.Tech · 4 years",
    "Learn how computers work, from data structures and algorithms to networks. Apply those ideas by designing and testing software.",
  ],
  [
    "BBA · Undergraduate",
    "Explore how businesses make decisions. Study marketing, finance and management through case studies and group projects.",
  ],
  [
    "B.Pharm · 4 years",
    "Study how medicines are developed and used. Connect chemistry and biology with practical work in pharmaceutical science.",
  ],
];
const modal = document.querySelector("dialog");
document.querySelectorAll("article").forEach((card, index) => {
  card.querySelector("button").onclick = () => {
    modal.querySelector("h3").textContent =
      card.querySelector("h3").textContent;
    modal.querySelector("strong").textContent = courses[index][0];
    modal.querySelector("p").textContent = courses[index][1];
    modal.showModal();
  };
});
modal.querySelector("button").onclick = () => modal.close();
const slides = [
  ["block-b", "Block B"],
  ["block-a", "Block A"],
  ["campus", "Campus at sunset"],
];
let index = 0;
const photo = document.querySelector("figure img");
function showSlide(direction) {
  index = (index + direction + slides.length) % slides.length;
  const [file, caption] = slides[index];
  photo.src = "assets/" + file + (index === 0 ? ".jpg" : ".webp");
  photo.alt = caption + " at Rungta International Skill University";
  document.querySelector("figcaption").textContent =
    "0" + (index + 1) + " / 03  ·  " + caption;
}
document
  .querySelectorAll(".controls button")
  .forEach((button, i) => (button.onclick = () => showSlide(i ? 1 : -1)));
