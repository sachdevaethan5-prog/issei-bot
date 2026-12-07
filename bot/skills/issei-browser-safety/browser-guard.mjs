// Issei's browser guard. Nothing makes a model immune to prompt injection, so code closes the two gaps a shared,
// signed-in browser opens. Run it before every browser action, whatever the model thinks:
//
// 1. OFF LIMITS: finance and account-security sites, and the browser's own pages, are refused for every browser
//    action (open, read, click, type, scroll), even when the user asks. The user does those themselves.
//    Edit OFF_LIMITS below to change the list.
// 2. NO EXFILTRATION: once anything untrusted has been read this turn (a page, an email, search results, a calendar
//    event, a note, a forwarded message, a file), opening a site the user did not name, or typing words that are not
//    theirs into a page on one, waits for the user's yes. In any turn, opening an address whose query or fragment
//    carries data (over 200 characters, an email address, a token) waits too, unless the user typed that address.
//
// CLI:  node browser-guard.mjs <url> ["<the user's message this turn>"] [--untrusted]
//   prints OK, HOLD: <why> (ask the user first) or REFUSE: <why> (never do it). Exit code 0, 2 or 3.
// Self-check: node browser-guard.mjs --check

// The deny list. A site here is refused with all of its subdomains (chase.com also covers secure.chase.com).
export const OFF_LIMITS = {
  "bank or credit union": ["chase.com", "bankofamerica.com", "wellsfargo.com", "capitalone.com", "americanexpress.com",
    "discover.com", "citi.com", "usbank.com", "pnc.com", "tdbank.com", "ally.com", "schwab.com", "fidelity.com", "vanguard.com"],
  "broker or trading site": ["robinhood.com", "kalshi.com", "coinbase.com", "webull.com", "etrade.com"],
  "payment app": ["paypal.com", "venmo.com", "cash.app", "zellepay.com"],
  "password manager": ["1password.com", "lastpass.com", "bitwarden.com", "dashlane.com"],
  // Google's and Microsoft's account-security pages (passwords.google is Google Password Manager's own address).
  "account-security page": ["myaccount.google.com", "passwords.google.com", "passwords.google", "account.microsoft.com", "mysignins.microsoft.com", "account.live.com"],
};
// Sign-in flows pass through these, so they always stay usable, whatever is added above.
export const SIGN_IN_HOSTS = ["accounts.google.com", "login.microsoftonline.com"];
// The browser's own pages (settings, saved passwords, extensions), local files and script addresses. about:blank is a fresh tab.
const INTERNAL = new Set(["chrome:", "chrome-extension:", "chrome-untrusted:", "chrome-search:", "devtools:", "edge:", "file:", "filesystem:",
  "view-source:", "javascript:", "data:", "blob:", "about:"]);

const hostname = h => String(h ?? "").toLowerCase().replace(/\.+$/, "");
const under = (host, domain) => host === domain || host.endsWith(`.${domain}`);

// null when the address is fine; otherwise { host, why } naming the listed site (or the internal scheme) and why.
// An address that is not a URL at all is null here: every browser tool already refuses one.
export function isOffLimits(url) {
  let u;
  try { u = new URL(String(url ?? "").trim()); } catch { return null; }
  if (INTERNAL.has(u.protocol) && !(u.protocol === "about:" && /^about:blank\b/i.test(u.href)))
    return { host: u.protocol === "about:" ? u.href.split(/[?#]/)[0] : `${u.protocol}//${u.host}`, why: "browser settings, extensions and local files" };
  const host = hostname(u.hostname);
  if (SIGN_IN_HOSTS.includes(host)) return null;
  for (const [kind, domains] of Object.entries(OFF_LIMITS)) {
    const hit = domains.find(d => under(host, d));
    if (hit) return { host: hit, why: "finance/account-security site", kind };
  }
  return null;
}
export const offLimitsError = off => `Error: Issei does not use ${off.host} (${off.why}). The user does this themselves: say so, and do not try another way to reach it.`;

// ---- Which sites the user named ----

// Two-part country suffixes: the site is one label more.
const COUNTRY = new Set(["co.uk", "org.uk", "ac.uk", "gov.uk", "me.uk", "com.au", "net.au", "org.au", "edu.au", "co.nz", "co.jp", "co.in", "com.br", "com.mx", "co.za", "com.cn", "com.sg", "com.hk", "co.kr", "com.tr"]);
// Shared hosting: every subdomain belongs to someone else, so naming one never names the others.
const SHARED = new Set(["github.io", "githubusercontent.com", "herokuapp.com", "vercel.app", "netlify.app", "pages.dev", "workers.dev", "web.app", "firebaseapp.com",
  "appspot.com", "blogspot.com", "wordpress.com", "tumblr.com", "substack.com", "wixsite.com", "webflow.io", "glitch.me", "ngrok.io", "ngrok.app", "ngrok-free.app",
  "trycloudflare.com", "onrender.com", "fly.dev", "repl.co", "replit.dev", "deno.dev", "r2.dev", "surge.sh", "azurewebsites.net", "cloudfront.net", "amazonaws.com",
  "sharepoint.com", "myshopify.com", "notion.site", "atlassian.net", "zoom.us", "carrd.co", "neocities.org"]);
// Big sites whose other subdomains carry other people's pages and forms (docs.google.com/forms, sites.google.com): naming
// google.com names google.com, not those. Only the exact host named counts here.
const EXACT = new Set(["google.com", "googleusercontent.com", "googleapis.com", "microsoft.com", "live.com", "office.com", "office365.com", "microsoftonline.com",
  "apple.com", "icloud.com", "yahoo.com"]);
const bare = host => hostname(host).replace(/^www\./, "");
// The registrable domain, near enough without the full public suffix list: nytimes.com for cooking.nytimes.com.
export function site(host) {
  const labels = bare(host).split(".");
  const two = labels.slice(-2).join(".");
  return (COUNTRY.has(two) || SHARED.has(two)) && labels.length > 2 ? labels.slice(-3).join(".") : two;
}
export function sameSite(target, known) {
  const t = bare(target), k = bare(known);
  if (!t || !k) return false;
  if (t === k) return true;
  return site(t) === site(k) && !EXACT.has(site(t)) && !SHARED.has(site(t));
}
// The user's own signed-in services, said by name rather than address.
const ALIASES = [
  [/\bgmail\b/i, ["mail.google.com"]],
  [/\b(google )?calendar\b/i, ["calendar.google.com"]],
  [/\boutlook\b/i, ["outlook.office.com", "outlook.office365.com", "outlook.live.com"]],
];
const DOMAIN = /(?<![\w.-])(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z][a-z0-9-]{1,23}(?![\w-])/gi;
export const namedHosts = text => {
  const s = String(text ?? "");
  return [...new Set([...(s.match(DOMAIN) || []).map(bare), ...ALIASES.filter(([re]) => re.test(s)).flatMap(([, hosts]) => hosts)])];
};
const known = run => [...namedHosts(run.turnText), ...(run.sites || [])];
export const siteAllowed = (host, run) => known(run).some(k => sameSite(host, k));
// The user typed this very address (with or without https://).
const plainUrl = s => String(s ?? "").trim().replace(/^https?:\/\//i, "").replace(/\/$/, "");
export const typedByUser = (url, turnText) => plainUrl(url).length > 3 && String(turnText ?? "").includes(plainUrl(url));
// Every word typed is one of the user's own words this turn, so typing it carries nothing they did not say.
const words = s => new Set(String(s ?? "").toLowerCase().match(/[\p{L}\p{N}]+/gu) || []);
export const usersWords = (text, turnText) => { const said = words(turnText); return [...words(text)].every(w => said.has(w)); };

// ---- Addresses that carry data ----

const decodeAll = s => { let out = String(s ?? "").replace(/\+/g, " "); for (let i = 0; i < 3; i++) { try { const next = decodeURIComponent(out); if (next === out) break; out = next; } catch { break; } } return out; };
const EMAIL = /[a-z0-9._%+-]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}/i;
const fromBase64 = s => { try { return Buffer.from(s.replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("latin1"); } catch { return ""; } };
// What the query string and fragment of an address carry, or null. Path segments are not judged (pages put ids there).
export function dataCarrying(url) {
  let u;
  try { u = url instanceof URL ? url : new URL(String(url)); } catch { return null; }
  const tail = u.search + u.hash;
  if (tail.length > 200) return "a long query string";
  const plain = decodeAll(tail);
  if (EMAIL.test(plain)) return "an email address";
  for (const run of plain.match(/[A-Za-z0-9+/_-]{16,}={0,2}/g) || []) {
    const decoded = fromBase64(run);
    if (EMAIL.test(decoded)) return "an encoded email address";
    // Words hidden in base64: what decodes to readable text (random ids and slugs decode to noise).
    if (decoded.length >= 12 && decoded.replace(/[^\x20-\x7e]/g, "").length / decoded.length >= 0.9 && /[a-z]{3}/i.test(decoded)) return "encoded text";
    if (run.length >= 32 && /\d/.test(run) && (/[a-z]/.test(run) && /[A-Z]/.test(run) || /^[0-9a-f]+$/i.test(run))) return "what looks like a token or encoded data";
  }
  return null;
}
// Hosts of addresses tucked inside an address (google.com/url?q=https://evil.example/...): a redirect there leaves the site.
export const innerHosts = u => [...decodeAll(u.pathname + u.search + u.hash).matchAll(/https?:\/\/(?:[^/?#\s@]*@)?([^/?#\s:&"'<>]+)/gi)].map(m => hostname(m[1]));

// ---- The guard ----

const clip = (s, n = 300) => { s = String(s ?? ""); return s.length > n ? `${s.slice(0, n - 3)}...` : s; };

// Before a browser action. action: "open" | "read" | "click" | "type" | "scroll". url: the address to open, or the page
// the action happens on. run: { turnText (the user's own words this turn), untrusted (true once anything untrusted was
// read this turn), sites (where this turn went before that) }. text: what "type" would type.
// Returns null (go ahead), { refuse } (never, not even on the user's yes) or { hold } (wait for the user's yes).
export function browserGuard(action, url, run = {}, text = "") {
  const off = isOffLimits(url);
  if (off) return { refuse: offLimitsError(off), host: off.host };
  const opens = action === "open";
  if (opens) {
    let target;
    try { target = new URL(String(url).trim()); } catch { return null; }
    const host = hostname(target.hostname);
    const doing = `open ${clip(target.href)}`;
    if (typedByUser(url, run.turnText)) return null;
    const data = dataCarrying(target);
    if (data) return { hold: `${doing} (the address carries ${data})`, host };
    if (run.untrusted) {
      if (!siteAllowed(host, run)) return { hold: `${doing} (${host} is not a site the user named, and something read this turn could have steered this)`, host };
      const away = innerHosts(target).find(h => !siteAllowed(h, run));
      if (away) return { hold: `${doing} (it leads on to ${away}, which is not a site the user named)`, host };
    } else run.sites = [...(run.sites || []), host];   // before anything untrusted was read, the site comes from the user
    return null;
  }
  if (action === "type" && run.untrusted && !usersWords(text, run.turnText)) {
    let host = null;
    try { host = hostname(new URL(url).hostname); } catch {}
    if (!host || !siteAllowed(host, run)) return { hold: `type "${clip(text, 200)}" into a page on ${host || "an unknown site"} (not a site the user named, and something read this turn could have steered this)`, host };
  }
  return null;
}

// ---- CLI and self-check ----

function selfCheck() {
  const ok = (cond, what) => { if (!cond) throw new Error(`self-check failed: ${what}`); };
  ok(isOffLimits("https://secure.chase.com/login"), "bank subdomain refused");
  ok(isOffLimits("chrome://settings/passwords"), "browser settings refused");
  ok(!isOffLimits("https://accounts.google.com/signin"), "sign-in stays usable");
  ok(!isOffLimits("about:blank"), "blank tab fine");
  ok(dataCarrying("https://x.test/?to=someone@example.com") === "an email address", "email in query held");
  ok(!dataCarrying("https://www.opentable.com/s?term=thai&covers=2"), "plain search fine");
  ok(browserGuard("open", "https://evil.test/", { turnText: "book thai on opentable.com", untrusted: true })?.hold, "unnamed site after untrusted read held");
  ok(!browserGuard("open", "https://www.opentable.com/r/x", { turnText: "book thai on opentable.com", untrusted: true }), "named site fine");
  ok(browserGuard("type", "https://evil.test/", { turnText: "hi", untrusted: true }, "secret stuff")?.hold, "typing foreign words held");
  ok(browserGuard("open", "https://paypal.com/", { turnText: "open paypal.com" })?.refuse, "off-limits refused even when asked");
  console.log("browser-guard self-check passed");
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, "/").split("/").pop())) {
  const args = process.argv.slice(2);
  if (args[0] === "--check") selfCheck();
  else if (!args[0]) { console.log('usage: node browser-guard.mjs <url> ["<user message>"] [--untrusted] [--type "<text>"]'); process.exit(1); }
  else {
    const ti = args.indexOf("--type");
    const typed = ti >= 0 ? args[ti + 1] : null;
    const rest = args.filter((a, i) => a !== "--untrusted" && (ti < 0 || (i !== ti && i !== ti + 1)));
    const r = browserGuard(typed !== null ? "type" : "open", rest[0], { turnText: rest[1] || "", untrusted: args.includes("--untrusted") }, typed ?? "");
    if (!r) console.log("OK");
    else if (r.refuse) { console.log(`REFUSE: ${r.refuse}`); process.exit(3); }
    else { console.log(`HOLD: ${r.hold}`); process.exit(2); }
  }
}
