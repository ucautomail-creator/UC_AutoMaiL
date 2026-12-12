"use strict";

const theme = getComputedStyle(document.documentElement);
const english = document.documentElement.lang === "en";
const themeColor = theme.getPropertyValue("--rail").trim();
if (themeColor) document.querySelector('meta[name="theme-color"]').content = themeColor;

const nav = document.querySelector("#site-nav");
const menuButton = document.querySelector("#menu-toggle");
const navLinks = [...nav.querySelectorAll('a[href^="#"]')];
const sections = navLinks.map((link) => document.querySelector(link.hash));
const mobileMenu = window.matchMedia("(max-width: 52rem)");

function setMenu(open) {
  nav.hidden = mobileMenu.matches && !open;
  menuButton.setAttribute("aria-expanded", String(mobileMenu.matches && open));
}

document.documentElement.classList.add("has-menu");
menuButton.hidden = false;
setMenu(false);
mobileMenu.addEventListener("change", () => setMenu(false));
menuButton.addEventListener("click", () => setMenu(nav.hidden));

nav.addEventListener("click", (event) => {
  const link = event.target.closest('a[href^="#"]');
  if (link && mobileMenu.matches) {
    setMenu(false);
    const target = document.querySelector(link.hash);
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && mobileMenu.matches && !nav.hidden) {
    setMenu(false);
    menuButton.focus();
  }
});

function updateCurrentSection() {
  const readingLine = Math.min(180, window.innerHeight * 0.28);
  let current = 0;
  for (const [index, section] of sections.entries()) {
    if (section.getBoundingClientRect().top <= readingLine) current = index;
  }
  if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4) {
    current = sections.length - 1;
  }
  navLinks.forEach((link, index) => {
    if (index === current) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}

let scrollFrame = 0;
function requestSectionUpdate() {
  if (scrollFrame) return;
  scrollFrame = window.requestAnimationFrame(() => {
    scrollFrame = 0;
    updateCurrentSection();
  });
}

window.addEventListener("scroll", requestSectionUpdate, { passive: true });
window.addEventListener("resize", requestSectionUpdate);
window.addEventListener("hashchange", requestSectionUpdate);
requestSectionUpdate();

const copyButton = document.querySelector("#copy-command");
const command = document.querySelector("#install-command");
const copyStatus = document.querySelector("#copy-status");
copyButton.hidden = false;
copyButton.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(command.textContent.trim());
    copyStatus.textContent = english ? "Install command copied." : "インストールコマンドをコピーしました。";
  } catch {
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(command);
    selection.removeAllRanges();
    selection.addRange(range);
    copyStatus.textContent = english
      ? "Command selected. Use your keyboard shortcut to copy it."
      : "コマンドを選択しました。キーボードのコピー操作を使ってください。";
  }
  copyStatus.hidden = false;
});

const chart = document.querySelector("#forecast-chart");
const context = chart.getContext("2d");
const periods = document.querySelector("#chart-periods");
const coverage = document.querySelector("#period-coverage");
const windowButtons = [...periods.querySelectorAll("button")];

function chartColor(name, fallback) {
  return theme.getPropertyValue("--chart-" + name).trim() || fallback;
}

const forecastColors = {
  label: chartColor("label", "#475b6f"),
  grid: chartColor("grid", "#e1e8ed"),
  interval: chartColor("interval", "#d1e7e4"),
  predicted: chartColor("predicted", "#096c68"),
  observed: chartColor("observed", "#ad541c")
};

function drawForecast(rows) {
  const width = chart.clientWidth;
  const height = chart.clientHeight;
  if (!width || !height) return;
  const ratio = window.devicePixelRatio || 1;
  chart.width = Math.round(width * ratio);
  chart.height = Math.round(height * ratio);
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  const box = { left: 36, top: 26, right: width - 13, bottom: height - 24 };
  const x = (index) => box.left + (box.right - box.left) * index / (rows.length - 1);
  const y = (value) => box.bottom - (box.bottom - box.top) * (value - 160) / (630 - 160);
  context.font = "12px 'Yu Gothic UI', Meiryo, system-ui, sans-serif";
  context.fillStyle = forecastColors.label;
  context.fillText(english ? "Passengers (thousands)" : "旅客数（千人）", 3, 15);
  context.textAlign = "right";

  for (let value = 200; value <= 600; value += 100) {
    context.strokeStyle = forecastColors.grid;
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(box.left, y(value));
    context.lineTo(box.right, y(value));
    context.stroke();
    context.fillText(String(value), box.left - 6, y(value) + 4);
  }

  context.beginPath();
  rows.forEach((row, index) => context.lineTo(x(index), y(row[4])));
  [...rows].reverse().forEach((row, index) => context.lineTo(x(rows.length - 1 - index), y(row[3])));
  context.closePath();
  context.fillStyle = forecastColors.interval;
  context.fill();

  function line(column, color) {
    context.strokeStyle = color;
    context.lineWidth = 2;
    context.lineJoin = "round";
    context.beginPath();
    rows.forEach((row, index) => context.lineTo(x(index), y(row[column])));
    context.stroke();
  }

  line(2, forecastColors.predicted);
  line(1, forecastColors.observed);
  context.fillStyle = forecastColors.observed;
  rows.forEach((row, index) => {
    context.beginPath();
    context.arc(x(index), y(row[1]), 2.05, 0, Math.PI * 2);
    context.fill();
  });

  context.fillStyle = forecastColors.label;
  const end = rows.length - 1;
  const middle = Math.floor(end / 2);
  const dates = [[0, "left"], [middle, "center"], [end, "right"]];
  for (const [index, alignment] of dates) {
    context.textAlign = alignment;
    context.fillText(rows[index][0], x(index), height - 5);
  }
}

if (context && typeof forecastWindows !== "undefined") {
  let selectedWindow = 0;
  periods.hidden = false;
  document.querySelector("#chart-body").hidden = false;

  function selectWindow(index) {
    selectedWindow = index;
    const { covered, rows } = forecastWindows[index];
    windowButtons.forEach((button, position) => {
      button.setAttribute("aria-pressed", String(position === index));
    });
    const first = rows[0][0];
    const last = rows.at(-1)[0];
    coverage.textContent = english
      ? `Period ${index + 1}: ${covered} of ${rows.length} observations inside the interval`
      : `第${index + 1}期の区間内は ${covered} / ${rows.length}件`;
    chart.setAttribute("aria-label", english
      ? `Three-month-ahead forecasts and observations from ${first} to ${last}. ${covered} of ${rows.length} inside the interval.`
      : `${first}から${last}の3か月先予測と実測。区間内は${covered}件、全${rows.length}件。`);
    drawForecast(rows);
  }

  periods.addEventListener("click", (event) => {
    const button = event.target.closest("[data-window]");
    if (button) selectWindow(Number(button.dataset.window));
  });
  const redraw = () => drawForecast(forecastWindows[selectedWindow].rows);
  if ("ResizeObserver" in window) new ResizeObserver(redraw).observe(chart);
  else window.addEventListener("resize", redraw);
  selectWindow(0);
}
