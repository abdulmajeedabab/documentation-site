// phraseology pages, chapter 1 and 2

// yellow marks, set to false before publishing
const SHOW_CHECKS = true;

const NAMES = { OEJN: "Jeddah", OERK: "Riyadh", OEDF: "Dammam", OEMA: "Madinah", OEGS: "Gassim", OEGN: "Jazan" };

// from the SOPs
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
    OEJN: { exit: "after vacating, follow M4X Arrival Taxi Route", wind: "340", rwy: "34R" },
    OERK: { exit: "plan to vacate A4", wind: "340", rwy: "33L" },
    OEDF: { exit: "plan to vacate B4", wind: "340", rwy: "34L" },
    OEMA: { exit: "plan to vacate J4", wind: "340", rwy: "35" },
    OEGS: { exit: "plan to vacate A1", wind: "140", rwy: "15" },
  },
  handoff: {
    OEJN: { station: "Jeddah Approach", freq: "124.0" },
    OERK: { station: "Riyadh Approach", freq: "120.0" },
    OEDF: { station: "Dammam Approach", freq: "126.3" },
    OEMA: { station: "Madinah Approach", freq: "125.1" },
    OEGS: { station: "Gassim Approach", freq: "119.15" },
  },
};

const find = (s) => document.querySelector(s);
const all = (s) => [...document.querySelectorAll(s)];
const make = (tag, name, text = "") => {
  const el = document.createElement(tag);
  el.className = name;
  el.textContent = text;
  return el;
};


// table columns, by the name on top
for (const th of all("article th")) {
  if (th.textContent === "Controller") th.className = "rt-atc";
  if (th.textContent === "Pilot") th.className = "rt-pilot";
  if (th.textContent === "Word") th.className = th.parentNode.cells.length === 4 ? "rt-key" : "rt-atc rt-word";
}


// airport tabs
const tabs = find(".rt-tabs");
if (tabs) {
  const airports = EXAMPLES[tabs.dataset.set];

  // data-only = one airport, hides everything under it until the next heading
  for (const start of all("[data-only]")) {
    const part = make("div", "rt-only");
    part.dataset.airport = start.dataset.only;
    start.before(part);
    while (part.nextElementSibling && !part.nextElementSibling.matches("h2, h3")) part.append(part.nextElementSibling);
  }

  const pick = (code) => {
    for (const word of all("[data-v]")) {
      const text = airports[code][word.dataset.v];
      word.textContent = word.matches(".rt-start") ? text[0].toUpperCase() + text.slice(1) : text;
    }
    for (const part of all(".rt-only")) part.hidden = part.dataset.airport !== code;
    for (const tab of tabs.children) tab.ariaPressed = tab.dataset.code === code;
  };

  for (const code in airports) {
    const tab = make("button", "");
    tab.dataset.code = code;
    tab.innerHTML = `<b>${code}</b> ${NAMES[code]}`;
    tab.onclick = () => pick(code);
    tabs.append(tab);
  }
  pick("OEJN");
}


// practice button
for (const th of all(".rt-atc, .rt-key")) {
  for (const row of th.closest("table").tBodies[0].rows) {
    const cell = row.cells[th.cellIndex];
    if (!cell.textContent.trim()) continue;
    const hint = make("span", "rt-hint", "Say it, then click to check");
    const option = cell.querySelector(".rt-option");
    if (option) option.after(hint);
    else cell.prepend(hint);
    cell.classList.add("rt-say");
    cell.onclick = () => cell.classList.add("rt-seen");
  }
}
const side = find(".rt-key") ? "words" : "controller side";
const practice = make("button", "", `Practise: hide the ${side}`);
practice.ariaPressed = false;
practice.onclick = () => {
  const on = document.body.classList.toggle("rt-practice");
  practice.ariaPressed = on;
  practice.textContent = on ? `Show the ${side}` : `Practise: hide the ${side}`;
  for (const cell of all(".rt-seen")) cell.classList.remove("rt-seen");
};
find(".rt-tools").append(practice);


// 1.1.2.3 box
// how many letters or numbers after the country
const LIMIT = {};
for (const c of "A6 A7 9K A4O JY OD YK YI EP 7O SU TC AP VT 4R S2 9N 8Q 5A TS 7T CN ST ET 5Y 5N EC OO SE LN EI CS LZ SX LX 9M 9V HS VH ZK ZS P4 VP".split(" ")) LIMIT[c] = 3;
for (const c of "A9C OE PH HB OY OH HA SP PK VN JA HL F D I C M".split(" ")) LIMIT[c] = 4;
for (const c of "B RP".split(" ")) LIMIT[c] = 5;

// says what is wrong, empty if ok
const wrong = (text) => {
  // FAA
  if (/^N./.test(text)) return /^N-?([1-9](\d{0,4}|\d{0,3}[A-HJ-NP-Z]|\d{0,2}[A-HJ-NP-Z]{2}))?$/.test(text) ? "" : "FAA limit: 5 characters after N. Start with 1 to 9. Only the last 1 or 2 can be letters, never I or O.";
  if (/^HZ/.test(text)) return /^HZ-?[A-Z0-9]{0,4}$/.test(text) ? "" : "HZ limit: 3 or 4 letters or numbers.";
  if (/^G[-A-Z]/.test(text)) return /^G-?[A-Z]{0,4}$/.test(text) ? "" : "G limit: 4 letters.";

  const country = [3, 2, 1].map((n) => text.slice(0, n)).find((c) => LIMIT[c] && (c[1] || text.indexOf("-") < 2));
  if (country) return new RegExp(`^${country}-?[A-Z0-9]{0,${LIMIT[country]}}$`).test(text) ? "" : `${country} limit: ${LIMIT[country]} letters or numbers after the country mark.`;

  // anything else, 7 max
  return /^([A-Z0-9]{0,7}|(?=.{0,8}$)[A-Z0-9]{1,3}-[A-Z0-9]{0,5})$/.test(text) ? "" : "ICAO limit: 7 letters and numbers, with one dash after the country mark.";
};

const speller = find(".rt-speller");
if (speller) {
  const words = {};
  for (const th of all(".rt-key")) {
    for (const row of th.closest("table").tBodies[0].rows) {
      words[row.cells[th.cellIndex - 1].textContent] = row.cells[th.cellIndex].querySelector("strong")?.textContent;
    }
  }

  const input = make("input", "");
  const output = make("output", "");
  const hint = make("small", "");
  input.ariaLabel = "Text to spell";
  hint.role = "status";
  let last = "";

  const spell = (typed) => {
    let text = typed.replace(/[\u2010-\u2015\u2212]/g, "-").replace(/[^A-Z0-9-]/g, "");
    hint.textContent = text.length < typed.length ? "Use only letters, numbers and one dash." : "";
    while (wrong(text)) {
      hint.textContent = wrong(text);
      text = text.length === last.length + 1 ? last : text.slice(0, -1);
    }
    last = text;
    output.textContent = [...text].map((c) => words[c]).filter(Boolean).join(" ");
    return text;
  };

  input.oninput = () => {
    const typed = input.value.toUpperCase();
    const at = input.selectionStart;
    const text = spell(typed);
    if (text === typed) return;
    input.value = text;
    input.setSelectionRange(at - typed.length + text.length, at - typed.length + text.length);
  };
  input.value = spell("HZ-AGM");
  speller.append(input, output, hint);
}


// list of what's still to check
const checks = all(".rt-check");
if (SHOW_CHECKS && checks.length) {
  document.body.classList.add("rt-checking");
  const list = {};
  let title;
  for (const el of all("article :is(h2, h3), .rt-check")) {
    if (el.matches(".rt-check")) list[title.id] = `<li><a href="#${title.id}">${title.textContent}</a>: ${el.dataset.why}</li>`;
    else title = el;
  }
  const items = Object.values(list);
  const box = make("details", "warning");
  box.innerHTML = `<summary>Still to check before publishing: ${items.length}</summary><ol>${items.join("")}</ol>`;
  find(".rt-tools").after(box);
}


// Continue Reading button, goes back to the link you clicked
const back = make("button", "md-typeset rt-back", "\u21A9\uFE0E Continue Reading");
back.hidden = true;
document.body.append(back);

const spots = [];
let away = false;
const topOf = (link) => link.getBoundingClientRect().top;
const seen = ([link]) => topOf(link) > 100 && topOf(link) < innerHeight;
const goTo = (link, top) => {
  scrollBy({ top: topOf(link) - top, behavior: "instant" });
  link.classList.add("rt-returned");
  setTimeout(() => link.classList.remove("rt-returned"), 2000);
};

// coming from another page, like 1.1 to 2.1
let { from, y } = sessionStorage;
delete sessionStorage.from;
if (from === location.pathname) {
  scrollTo({ top: y, behavior: "instant" });
  from = "";
}
back.hidden = !from;

find("article").addEventListener("click", (e) => {
  const link = e.target.closest("a[href]:not(.headerlink)");
  if (!link || e.ctrlKey || e.metaKey || e.shiftKey) return;
  if (link.matches(".rt-panel")) {
    e.preventDefault();
    openSop(link).catch(() => location = link.href);
  } else if (link.pathname === location.pathname) {
    spots.push([link, topOf(link)]);
    away = false;
    back.hidden = false;
  } else if (link.origin === location.origin) {
    sessionStorage.from = location.pathname;
    sessionStorage.y = scrollY;
  }
});

const drop = () => {
  do spots.pop(); while (spots.length && seen(spots.at(-1)));
  away = false;
  back.hidden = !spots.length && !from;
};

back.onclick = () => {
  if (spots.length) {
    goTo(...spots.at(-1));
    drop();
  } else {
    sessionStorage.from = from;
    location = from;
  }
};

// hide it if you scroll back to the link yourself
addEventListener("scroll", () => {
  if (!spots.length) return;
  if (!seen(spots.at(-1))) away = true;
  else if (away) drop();
});


// opens the SOP section on top of the page
const sop = make("dialog", "md-typeset rt-dialog");
sop.innerHTML = `<div></div><form method="dialog"><button class="rt-back" autofocus>${back.textContent}</button></form>`;
sop.onclick = (e) => { if (e.target === sop) sop.close(); };
document.body.append(sop);

const openSop = async (link) => {
  const top = topOf(link);
  const path = (a) => decodeURI(a.pathname).replaceAll(" ", "-");
  const { href } = all(".md-nav a").find((a) => path(a) === path(link)) || link;

  const page = new DOMParser().parseFromString(await (await fetch(href)).text(), "text/html");
  const base = page.createElement("base");
  base.href = href;
  page.head.prepend(base);
  for (const img of page.images) img.src = img.src;
  for (const a of page.links) { a.href = a.href; a.target = "_blank"; }

  let el = page.getElementById(link.hash.slice(1));
  const section = [el];
  while ((el = el.nextElementSibling) && !el.matches("h1, h2, h3, h4")) section.push(el);

  sop.firstChild.replaceChildren(...section);
  sop.onclose = () => goTo(link, top);
  sop.showModal();
  sop.firstChild.scrollTop = 0;
};
