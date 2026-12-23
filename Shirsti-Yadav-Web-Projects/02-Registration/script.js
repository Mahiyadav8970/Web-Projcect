const form = document.querySelector("form");
const body = document.querySelector("tbody");
const today = new Date();
today.setDate(today.getDate() - 1);
today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
form.elements.birthday.max = today.toISOString().slice(0, 10);
const student = form.elements.student;
student.oninput = () => student.setCustomValidity("");
form.onsubmit = (event) => {
  event.preventDefault();
  const name = student.value.trim().replace(/\s+/g, " ");
  if (!/\p{L}/u.test(name)) {
    student.setCustomValidity("Enter a name with at least one letter.");
    student.reportValidity();
    return;
  }
  const roll = "RISU-" + String(body.rows.length + 1).padStart(3, "0");
  const row = body.insertRow(0);
  const initials = document.createElement("b");
  initials.textContent = name
    .split(" ")
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
  row.insertCell().append(initials, name);
  row.insertCell().textContent = roll;
  row.insertCell().textContent = form.elements.course.value;
  document
    .querySelectorAll(".count")
    .forEach((c) => (c.textContent = body.rows.length));
  document.querySelector("[role=status]").textContent =
    name + " added to this list with roll number " + roll + ".";
  form.reset();
  search.value = "";
  filterRows();
  document.querySelector("#students").scrollIntoView();
};
const search = document.querySelector(".search input");
function filterRows() {
  const term = search.value.toLowerCase().trim();
  let matches = 0;
  for (const row of body.rows) {
    row.hidden = !Array.from(row.cells).some((cell) =>
      cell.textContent.toLowerCase().includes(term),
    );
    if (!row.hidden) matches++;
  }
  document.querySelector(".empty").hidden = matches > 0;
}
search.oninput = filterRows;
function updateProgress() {
  const complete =
    ["student", "email", "phone", "birthday", "course"].filter(
      (field) => form.elements[field].validity.valid,
    ).length + Number(Boolean(form.elements.gender.value));
  document.querySelector("progress").value = complete;
  document.querySelector("#counter").textContent = complete + " of 6 complete";
}
form.addEventListener("input", updateProgress);
form.addEventListener("reset", () => {
  student.setCustomValidity("");
  setTimeout(updateProgress, 0);
});
