const photos = [
  ["portrait", "Shirsti in a floral kurta", "62% center"],
  ["pink", "Shirsti wearing pink", "50% 37%"],
  ["red", "Shirsti outdoors", "50% 13%"],
];
let index = 0;
const image = document.querySelector(".frame img");
function show(step) {
  index = (index + step + photos.length) % photos.length;
  const [name, alt, position] = photos[index];
  image.src = "assets/" + name + ".jpg";
  image.alt = alt;
  image.style.objectPosition = position;
  document
    .querySelector("#dots")
    .setAttribute("aria-label", "Photo " + (index + 1) + " of 3");
  document
    .querySelectorAll("#dots i")
    .forEach((dot, i) => dot.classList.toggle("active", i === index));
}
document
  .querySelectorAll(".album button")
  .forEach((button, i) => (button.onclick = () => show(i ? 1 : -1)));
show(0);
// Interpolate each RGB channel of the pink and blue swatches.
const slider = document.querySelector("#ratio");
const out = document.querySelector("output");
const statusText = document.querySelector("[role=status]");
slider.oninput = () => {
  const blue = [51, 115, 231],
    pink = [251, 112, 165];
  const colour =
    "#" +
    pink
      .map((start, i) =>
        Math.round(start + ((blue[i] - start) * slider.value) / 100)
          .toString(16)
          .padStart(2, "0"),
      )
      .join("");
  document.querySelector("#paint").style.background = colour;
  out.value = colour.toUpperCase();
  statusText.textContent = "";
};
slider.oninput();
document.querySelector("#copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText(out.value);
    statusText.textContent = "Colour copied!";
  } catch {
    const range = document.createRange();
    range.selectNodeContents(out);
    getSelection().removeAllRanges();
    getSelection().addRange(range);
    statusText.textContent = "Select Copy to save the code.";
  }
};
