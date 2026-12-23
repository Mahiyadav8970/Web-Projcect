const $ = (selector) => document.querySelector(selector);
const screenValue = $("output"),
  expression = $("#expression"),
  pair = $("#pair");
let entry = "0",
  left = null,
  operation = "",
  waiting = false,
  repeat = null,
  memory = 0,
  failed = false;
let records = [];
const operations = {
  "+": (a, b) => a + b,
  "−": (a, b) => a - b,
  "×": (a, b) => a * b,
  "÷": (a, b) => {
    if (b === 0) throw Error("Cannot divide by zero");
    return a / b;
  },
};
// Keep a twelve-digit desk display and remove binary rounding noise.
function rounded(value) {
  if (!Number.isFinite(value)) throw Error("Number out of range");
  const result = Number(value.toPrecision(12));
  if (!Number.isFinite(result)) throw Error("Number out of range");
  return result;
}
function render() {
  screenValue.value = failed ? "Error" : entry.replace(/^-/, "−");
  screenValue.style.fontSize =
    Math.min(
      62,
      (screenValue.clientWidth - 8) / (0.6 * screenValue.value.length),
    ) + "px";
  $("#memory").hidden = memory === 0;
  document
    .querySelectorAll(".pad .op")
    .forEach((b) =>
      b.classList.toggle("active", operation === b.textContent && waiting),
    );
}
function reset() {
  entry = "0";
  left = null;
  operation = "";
  repeat = null;
  failed = false;
  waiting = false;
  expression.textContent = "";
}
function record(text, result) {
  entry = String(result);
  expression.textContent = text + " =";
  records.unshift({ text, entry });
  if (records.length > 50) records.pop();
  waiting = true;
}
function calculate(a, op, b) {
  const result = rounded(operations[op](a, b));
  record(a + " " + op + " " + b, result);
  return result;
}
function safely(fn) {
  try {
    fn();
  } catch (error) {
    reset();
    failed = true;
    expression.textContent = error.message;
  }
  render();
}
function press(key) {
  if (key === "AC") {
    reset();
    return;
  }
  if (failed) {
    if (!/^[0-9.]$/.test(key) && key !== "MR" && key !== "π") return;
    reset();
  }
  const current = Number(entry);
  if (key === "π") {
    entry = String(rounded(Math.PI));
    waiting = !operation;
    repeat = null;
    if (!operation) expression.textContent = "π";
    return;
  }
  if (["sin", "cos", "tan", "x²"].includes(key)) {
    const angle = current % 360;
    if (key === "tan" && Math.abs(angle % 180) === 90)
      throw Error("Undefined tangent");
    let value;
    if (key === "x²") value = current * current;
    else if (key === "cos" && Math.abs(angle % 180) === 90) value = 0;
    else if (key !== "cos" && angle % 180 === 0) value = 0;
    else value = Math[key]((angle * Math.PI) / 180);
    value = rounded(value);
    if (operation) {
      entry = String(value);
      waiting = false;
    } else
      record(
        key === "x²" ? "(" + current + ")²" : key + "(" + current + "°)",
        value,
      );
    repeat = null;
    return;
  }
  if (/^[0-9.]$/.test(key)) {
    if (waiting) {
      entry = "0";
      waiting = false;
    }
    if (!operation) {
      expression.textContent = "";
      repeat = null;
    }
    if (key === ".") {
      if (!entry.includes(".") && !entry.includes("e")) entry += ".";
      return;
    }
    if (entry.replace(/\D/g, "").length >= 12 || entry.includes("e")) return;
    if (entry === "0" || entry === "-0") entry = entry.slice(0, -1);
    entry += key;
  } else if (key in operations) {
    if (operation && !waiting) left = calculate(left, operation, current);
    else if (!operation) left = current;
    operation = key;
    waiting = true;
    repeat = null;
    expression.textContent = left + " " + operation;
  } else if (key === "=") {
    if (operation) {
      repeat = { op: operation, b: waiting ? left : current };
      calculate(left, operation, repeat.b);
      left = null;
      operation = "";
    } else if (repeat) calculate(current, repeat.op, repeat.b);
    else waiting = true;
  } else if (key === "Del") {
    if (waiting && operation) return;
    if (waiting || entry.includes("e")) {
      reset();
      return;
    }
    entry = entry.slice(0, -1);
    if (!entry || entry === "-") entry = "0";
  } else if (key === "±") {
    if (waiting && operation) entry = "0";
    entry = entry.startsWith("-") ? entry.slice(1) : "-" + entry;
    waiting = false;
    repeat = null;
    if (!operation) expression.textContent = "";
  } else if (key === "%" || key === "√") {
    if (key === "√" && current < 0) throw Error("Square root of a negative");
    // Addition and subtraction use a percentage of the first operand.
    const base = operation === "+" || operation === "−" ? left : 1;
    const answer = rounded(
      key === "√" ? Math.sqrt(current) : (current / 100) * base,
    );
    if (operation) {
      entry = String(answer);
      waiting = false;
    } else record(key === "√" ? "√(" + current + ")" : current + "%", answer);
    repeat = null;
  } else if (key === "MC") memory = 0;
  else if (key === "MR") {
    entry = String(memory);
    waiting = false;
    repeat = null;
    if (!operation) expression.textContent = "";
  } else if (key === "M+" || key === "M−") {
    memory = rounded(memory + (key === "M+" ? current : -current));
    if (!operation) waiting = true;
  }
}
$("#theme").onclick = () => {
  const light = document.body.classList.toggle("light");
  $("#theme").setAttribute("aria-pressed", String(light));
};
const keys = new Map();
document.querySelectorAll("#classic button").forEach((button) => {
  const key = button.dataset.key || button.textContent.trim();
  keys.set(key, button);
  button.onclick = () => safely(() => press(key));
});
document.addEventListener("keydown", (event) => {
  if (
    $("dialog[open]") ||
    pair.hidden === false ||
    event.ctrlKey ||
    event.metaKey ||
    event.altKey
  )
    return;
  if (
    event.key === "Enter" &&
    event.target.matches("button:focus-visible") &&
    !event.target.closest(".keys")
  )
    return;
  const symbols = {
    Enter: "=",
    Escape: "AC",
    Backspace: "Del",
    Delete: "AC",
    "*": "×",
    "/": "÷",
    "-": "−",
    r: "√",
    R: "√",
  };
  const button = keys.get(symbols[event.key] || event.key);
  if (!button) return;
  event.preventDefault();
  button.click();
  button.classList.add("pressed");
  setTimeout(() => button.classList.remove("pressed"), 115);
});
function setMode(two) {
  $("#classic").hidden = two;
  pair.hidden = !two;
  document
    .querySelectorAll(".modes button")
    .forEach((button, i) =>
      button.setAttribute("aria-pressed", String(Boolean(i) === two)),
    );
  reset();
  render();
}
document
  .querySelectorAll(".modes button")
  .forEach((button, i) => (button.onclick = () => setMode(Boolean(i))));
pair.onsubmit = (event) => {
  event.preventDefault();
  safely(() =>
    calculate(
      pair.elements.a.valueAsNumber,
      event.submitter.textContent.trim(),
      pair.elements.b.valueAsNumber,
    ),
  );
};
pair.onreset = pair.oninput = () => {
  reset();
  render();
};
$("#history").onclick = () => {
  const list = $("ol");
  list.replaceChildren();
  $("#clear").hidden = !records.length;
  $("#log p").textContent = records.length
    ? "Choose a result to use it in the calculator."
    : "No calculations yet.";
  for (const item of records) {
    const row = document.createElement("li"),
      button = document.createElement("button"),
      value = document.createElement("strong");
    value.textContent = item.entry;
    button.append(item.text + " =", value);
    row.append(button);
    list.append(row);
    button.onclick = () => {
      setMode(false);
      entry = item.entry;
      waiting = true;
      expression.textContent = item.text + " =";
      render();
      $("#log").close();
    };
  }
  $("#log").showModal();
};
$("#clear").onclick = () => {
  records = [];
  $("#log").close();
};
$("#help").onclick = () => $("#shortcuts").showModal();
document
  .querySelectorAll("dialog header button")
  .forEach(
    (button) => (button.onclick = () => button.closest("dialog").close()),
  );
let timer;
$("#copy").onclick = async () => {
  if (failed) return;
  try {
    await navigator.clipboard.writeText(entry);
    $("#feedback").textContent = "RESULT COPIED";
  } catch {
    const range = document.createRange();
    range.selectNodeContents(screenValue);
    window.getSelection().removeAllRanges();
    window.getSelection().addRange(range);
    $("#feedback").textContent = "PRESS CTRL/CMD + C";
  }
  clearTimeout(timer);
  timer = setTimeout(() => ($("#feedback").textContent = "DEG"), 2000);
};
window.addEventListener("resize", render);
render();
