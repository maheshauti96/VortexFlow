// What every page shares: the theme, the header and the download links.

// The inline script in <head> sets html[data-theme] before first paint. This keeps it in step
// afterwards with the toggle and with the system.
const THEME_KEY = "vf-theme";
const darkQuery = matchMedia("(prefers-color-scheme: dark)");
const systemTheme = () => (darkQuery.matches ? "dark" : "light");
function storedTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    return saved === "light" || saved === "dark" ? saved : null;
  } catch { return null; }
}
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = getComputedStyle(document.documentElement).getPropertyValue("--bg").trim();
  document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
    const label = theme === "dark" ? "Switch to the light theme" : "Switch to the dark theme";
    button.setAttribute("aria-label", label);
    button.title = label;
  });
  document.dispatchEvent(new CustomEvent("vf-theme", { detail: { theme } }));
}
function setTheme(theme) {
  // Choosing what the system already shows means "follow the system" from here on.
  try {
    if (theme === systemTheme()) localStorage.removeItem(THEME_KEY);
    else localStorage.setItem(THEME_KEY, theme);
  } catch { /* private mode: the choice lasts for this page only */ }
  applyTheme(theme);
}
applyTheme(storedTheme() || systemTheme());
darkQuery.addEventListener("change", () => { if (!storedTheme()) applyTheme(systemTheme()); });
document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
  button.addEventListener("click", () => setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark"));
});

const nav = document.getElementById("nav");
const menuToggle = nav.querySelector(".menu-toggle");
const menu = nav.querySelector(".mobile-menu");
const stick = () => nav.classList.toggle("is-stuck", window.scrollY > 8);
stick();
window.addEventListener("scroll", stick, { passive: true });

function showMenu(open) {
  menu.hidden = !open;
  menuToggle.setAttribute("aria-expanded", String(open));
}
menuToggle.addEventListener("click", () => showMenu(menu.hidden));
menu.addEventListener("click", (event) => { if (event.target.closest("a")) showMenu(false); });
document.addEventListener("click", (event) => { if (!nav.contains(event.target)) showMenu(false); });
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !menu.hidden) { showMenu(false); menuToggle.focus(); }
});

// The page is stamped with the release it was published with. If GitHub has a newer one, move the
// link, version, size and checksum together, or not at all: a new file beside an old checksum
// tells people their good download has been tampered with.
const links = document.querySelectorAll("[data-download]");
const fields = (name) => document.querySelectorAll(`[data-release="${name}"]`);

function isNewer(candidate, published) {
  const [a, b] = [candidate, published].map((version) => version.split(".").map(Number));
  for (let i = 0; i < Math.max(a.length, b.length); i += 1) {
    if ((a[i] || 0) !== (b[i] || 0)) return (a[i] || 0) > (b[i] || 0);
  }
  return false;
}

function adopt(release) {
  const version = String(release.tag_name || "").replace(/^v/, "");
  const dmg = (release.assets || []).find((asset) => /\.dmg$/i.test(asset.name));
  const hash = /^sha256:([0-9a-f]{64})$/.exec(dmg?.digest || "");
  const published = fields("version")[0]?.textContent;
  if (!hash || !published || !/^\d+(\.\d+)*$/.test(version) || !isNewer(version, published)) return;
  links.forEach((link) => { link.href = dmg.browser_download_url; });
  const values = {
    version,
    sha256: hash[1],
    file: dmg.name,
    size: `${(dmg.size / 1e6).toFixed(1)} MB`,
    date: new Date(release.published_at).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }),
  };
  Object.entries(values).forEach(([name, value]) => fields(name).forEach((field) => { field.textContent = value; }));
}

if (links.length) {
  fetch("https://api.github.com/repos/maheshauti96/VortexFlow/releases/latest", { headers: { Accept: "application/vnd.github+json" } })
    .then((response) => (response.ok ? response.json() : null))
    .then((release) => { if (release) adopt(release); })
    .catch(() => { /* offline or rate limited: the stamped release stands */ });
}
