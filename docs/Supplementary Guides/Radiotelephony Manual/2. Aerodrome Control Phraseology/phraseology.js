/* Airport tabs and practice button for the phraseology pages in chapters 1 and 2.
   To correct an example, change the airport's line below. Values come from the
   phraseology in each airport's SOP: Delivery, Ground and Tower. */

/* Yellow "still to check" marks. Set to false before publishing to hide them all.
   To clear one, remove the <span class="rt-check"> around it in the page. */
const SHOW_CHECKS = true;

const NAMES = {
  OEJN: "Jeddah", OERK: "Riyadh", OEDF: "Dammam",
  OEMA: "Madinah", OEGS: "Gassim", OEGN: "Jazan",
};

const EXAMPLES = {
  clearance: {
    OEJN: { station: "Jeddah Clearance", stand: "44", dest: "Riyadh", route: "as filed", dep: "EGREP2W departure", rwy: "34C", climb: "6000" },
    OERK: { station: "King Khaled Clearance", stand: "304", dest: "Dammam", route: "as filed", dep: "ORNIP1D departure", rwy: "33R", climb: "8000" },
    OEDF: { station: "Dammam Ground", stand: "21", dest: "Jeddah", route: "as filed", dep: "MIBRA2E departure", rwy: "34L", climb: "4000" },
    OEMA: { station: "Madinah Ground", stand: "117", dest: "Riyadh", route: "as filed", dep: "MEDRO1K departure", rwy: "35", climb: "8000" },
    OEGS: { station: "Gassim Ground", stand: "2", dest: "Riyadh", route: "via G662 SIVIS, flight planned route", dep: "maintain runway heading after departure", rwy: "33", climb: "5000" },
    OEGN: { station: "Jazan Ground", stand: "2", dest: "Jeddah", route: "as filed", dep: "radar vectors after departure", rwy: "33", climb: "3000" },
  },
  push: {
    OEJN: { station: "Jeddah Ground", stand: "C3", face: "west", twy: "WA" },
    OERK: { station: "King Khaled Ground", stand: "403", face: "south", twy: "Echo" },
    OEDF: { station: "Dammam Ground", stand: "17", face: "south", twy: "Charlie" },
    OEMA: { station: "Madinah Ground", stand: "112", face: "south", twy: "Lima" },
    OEGS: { station: "Gassim Ground", stand: "G1", face: "south", twy: "Alpha" },
  },
  landing: {
    OEJN: { exit: "M6", wind: "340", rwy: "34R" },
    OERK: { exit: "A4", wind: "340", rwy: "33L" },
    OEDF: { exit: "B4", wind: "340", rwy: "34L" },
    OEMA: { exit: "J4", wind: "340", rwy: "35" },
    OEGS: { exit: "A1", wind: "140", rwy: "15" },
  },
  handoff: {
    OEJN: { station: "Jeddah Approach", freq: "124.0" },
    OERK: { station: "Riyadh Approach", freq: "120.0" },
    OEDF: { station: "Dammam Approach", freq: "126.3" },
    OEMA: { station: "Madinah Approach", freq: "125.1" },
    OEGS: { station: "Gassim Approach", freq: "119.15" },
  },
};

/* Airport tabs */
const tabs = document.querySelector(".rt-tabs");
if (tabs) {
  const airports = EXAMPLES[tabs.dataset.set];
  const show = (code) => {
    for (const word of document.querySelectorAll("[data-v]")) {
      word.textContent = airports[code][word.dataset.v];
    }
    for (const tab of tabs.children) {
      tab.setAttribute("aria-pressed", String(tab.dataset.code === code));
    }
  };
  for (const code of Object.keys(airports)) {
    const tab = document.createElement("button");
    tab.type = "button";
    tab.dataset.code = code;
    tab.innerHTML = `<b>${code}</b> ${NAMES[code]}`;
    tab.addEventListener("click", () => show(code));
    tabs.append(tab);
  }
  show("OEJN");
}

/* Practice button: hide the controller's words until you click them */
const tools = document.querySelector(".rt-tools");
if (tools) {
  for (const heading of document.querySelectorAll("th .rt-atc, th .rt-key")) {
    const column = heading.closest("th").cellIndex;
    for (const row of heading.closest("table").tBodies[0].rows) {
      const cell = row.cells[column];
      if (!cell.textContent.trim()) continue;
      const hint = document.createElement("span");
      hint.className = "rt-hint";
      hint.textContent = "Say it, then click to check";
      cell.prepend(hint);
      cell.classList.add("rt-say");
      cell.addEventListener("click", () => cell.classList.add("rt-seen"));
    }
  }
  const side = document.querySelector(".rt-key") ? "words" : "controller side";
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = `Practise: hide the ${side}`;
  button.setAttribute("aria-pressed", "false");
  button.addEventListener("click", () => {
    const on = document.body.classList.toggle("rt-practice");
    button.setAttribute("aria-pressed", String(on));
    button.textContent = on ? `Show the ${side}` : `Practise: hide the ${side}`;
    document.querySelectorAll(".rt-seen").forEach((cell) => cell.classList.remove("rt-seen"));
  });
  tools.append(button);
}

/* Speller: reads the letter and number tables on the page */
const speller = document.querySelector(".rt-speller");
if (speller) {
  const spoken = {};
  for (const heading of document.querySelectorAll("th .rt-key")) {
    const column = heading.closest("th").cellIndex;
    for (const row of heading.closest("table").tBodies[0].rows) {
      const word = row.cells[column].querySelector("strong");
      if (word) spoken[row.cells[column - 1].textContent.trim()] = word.textContent;
    }
  }
  const input = document.createElement("input");
  input.value = "HZ-AGM";
  input.maxLength = 20;
  input.setAttribute("aria-label", "Text to spell");
  const output = document.createElement("output");
  const spell = () => {
    output.textContent = [...input.value.toUpperCase()].map((c) => spoken[c]).filter(Boolean).join(" ");
  };
  input.addEventListener("input", spell);
  spell();
  speller.append(input, output);
}

/* List of everything still to check, at the top of the page */
const checks = document.querySelectorAll(".rt-check");
if (SHOW_CHECKS && checks.length) {
  document.body.classList.add("rt-checking");
  const sections = new Map();
  let heading = null;
  for (const el of document.querySelectorAll(".md-typeset :is(h2, h3), .rt-check")) {
    if (el.matches("h2, h3")) heading = el;
    else sections.set(heading, el.dataset.why);
  }
  const list = document.createElement("ol");
  for (const [section, why] of sections) {
    const link = document.createElement("a");
    link.href = `#${section.id}`;
    link.textContent = section.textContent;
    const item = document.createElement("li");
    item.append(link, `: ${why}`);
    list.append(item);
  }
  const box = document.createElement("details");
  box.className = "warning";
  const title = document.createElement("summary");
  title.textContent = `Still to check before publishing: ${sections.size}`;
  box.append(title, list);
  document.querySelector(".rt-tools").after(box);
}
