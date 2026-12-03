import crypto from "node:crypto";
import { list } from "@vercel/blob";
import { DEFAULTS } from "./_defaults.js";

// ---------- Responses ----------
export function send(res, status, data, headers = {}) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  for (const [k, v] of Object.entries(headers)) res.setHeader(k, v);
  res.end(JSON.stringify(data));
}

export async function readRaw(req, limit = 4 * 1024 * 1024) {
  // Vercel's runtime may have read the stream into req.body already
  const pre = req.body;
  if (Buffer.isBuffer(pre)) {
    if (pre.length > limit) throw Object.assign(new Error("Too large"), { status: 413 });
    return pre;
  }
  if (typeof pre === "string" && pre.length) return Buffer.from(pre, "binary");
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > limit) throw Object.assign(new Error("Too large"), { status: 413 });
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

export async function readJson(req) {
  if (req.body && typeof req.body === "object" && !Buffer.isBuffer(req.body)) return req.body;
  const raw = await readRaw(req, 1024 * 1024);
  return raw.length ? JSON.parse(raw.toString("utf8")) : {};
}

// ---------- Admin session ----------
// The cookie is "<expiry>.<hmac>", signed with ADMIN_SECRET. No server state.
const COOKIE = "mk_admin";
const TTL = 7 * 24 * 3600; // a week

function sign(value) {
  return crypto.createHmac("sha256", process.env.ADMIN_SECRET || "").update(value).digest("base64url");
}

function same(a, b) {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

export function checkLogin(username, password) {
  const u = process.env.ADMIN_USERNAME;
  const p = process.env.ADMIN_PASSWORD;
  if (!u || !p || !process.env.ADMIN_SECRET) return false;
  // Evaluate both so a wrong username takes as long as a wrong password
  const okU = same(username || "", u);
  const okP = same(password || "", p);
  return okU && okP;
}

export function sessionCookie() {
  const exp = String(Math.floor(Date.now() / 1000) + TTL);
  return `${COOKIE}=${exp}.${sign(exp)}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${TTL}`;
}

export const clearCookie = `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`;

export function isAdmin(req) {
  const m = (req.headers.cookie || "").match(new RegExp(`(?:^|;\\s*)${COOKIE}=([^;]+)`));
  if (!m || !process.env.ADMIN_SECRET) return false;
  const [exp, mac] = m[1].split(".");
  if (!exp || !mac || !same(mac, sign(exp))) return false;
  return Number(exp) > Date.now() / 1000;
}

export function requireAdmin(req, res) {
  if (isAdmin(req)) return true;
  send(res, 401, { error: "Not signed in" });
  return false;
}

// ---------- Content ----------
// Every save writes a new content/<timestamp>.json; the newest one wins. A new
// URL per save means the blob CDN never serves a stale copy.
export const CONTENT_PREFIX = "content/";

export async function latestContentBlobs() {
  const { blobs } = await list({ prefix: CONTENT_PREFIX, limit: 1000 });
  return blobs.sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt));
}

export async function readContent() {
  const [latest] = await latestContentBlobs();
  if (!latest) return normalize(DEFAULTS);
  const r = await fetch(latest.url, { cache: "no-store" });
  if (!r.ok) throw new Error("Could not read content");
  return normalize(await r.json());
}

const str = (v, fallback = "", max = 4000) =>
  (typeof v === "string" ? v : fallback).replace(/maison kolkheti/gi, "Maison Colchia").replace(/[–—]/g, "-").slice(0, max).trim();
const color = (v, fallback) => (/^#[0-9a-f]{6}$/i.test(v || "") ? v : fallback);
const url = (v) => (typeof v === "string" && /^https:\/\/[^\s"'<>]+$/.test(v) ? v : "");

// Social addresses are often pasted without the scheme
const link = (v) => {
  const s = str(v, "", 500);
  return s ? url("https://" + s.replace(/^(https?:)?\/\//i, "")) : "";
};
// "" is a real choice (no date yet); anything malformed falls back
const day = (v, fallback) =>
  v === "" || /^\d{4}-\d{2}-\d{2}$/.test(v || "") ? v : fallback;

// The lines printed on an artist card, and the questions under them. Both are
// free lists the admin adds to and removes from. Entries saved before that kept
// one property per line and the questions as plain text.
const OLD_FIELDS = [["born", "Born"], ["lives", "Lives"], ["education", "Educ"], ["style", "Style"], ["shows", "Shows"], ["prize", "Prize"], ["note", "About"]];
const cardFields = (it) =>
  (Array.isArray(it?.fields)
    ? it.fields
    : OLD_FIELDS.filter(([k]) => k !== "note" || it?.note).map(([k, label]) => ({ label, value: it?.[k] }))
  ).slice(0, 30).map((f) => ({ label: str(f?.label, "", 60), value: str(f?.value, "", 2000) }));
const answers = (it) =>
  (Array.isArray(it?.qa)
    ? it.qa
    : String(it?.questions || "").split("\n").filter((q) => q.trim()).map((q) => ({ q }))
  ).slice(0, 20).map((x) => ({
    q: str(x?.q, "", 500).replace(/^\d+[.)]\s*/, ""),
    a: str(x?.a, "", 2000),
  }));

const artist = (it) => ({
  name: str(it?.name, "", 200),
  role: str(it?.role ?? it?.medium, "", 300),
  fields: cardFields(it),
  qa: answers(it),
  image: url(it?.image),
  video: url(it?.video),
  gallery: photos(it?.gallery, []),
  a: color(it?.a, "#17171a"),
  b: color(it?.b, "#2a2a30"),
});

const piece = (it) => ({
  name: str(it?.name, "", 200),
  medium: str(it?.medium, "", 300),
  note: str(it?.note),
  image: url(it?.image),
  a: color(it?.a, "#17171a"),
  b: color(it?.b, "#2a2a30"),
});

function section(input, def, shape = piece) {
  const s = input && typeof input === "object" ? input : {};
  const meta = Array.isArray(s.meta) ? s.meta : def.meta;
  const items = Array.isArray(s.items) ? s.items : def.items;
  return {
    tag: str(s.tag, def.tag, 80),
    title: str(s.title, def.title, 200),
    intro: str(s.intro, def.intro),
    meta: meta.slice(0, 6).map((m) => ({
      value: str(m?.value, "", 80),
      label: str(m?.label, "", 80),
    })),
    closingTitle: str(s.closingTitle, def.closingTitle, 200),
    closingText: str(s.closingText, def.closingText),
    items: items.slice(0, 200).map(shape),
  };
}

// Story photos are uploads, or the ones that ship with the site
const picture = (v) => (/^\/assets\/story\/[\w-]+\.webp$/.test(v || "") ? v : url(v));
// Width and height, when known, let the page keep room for a photo before it loads
const side = (v) => (Number.isInteger(v) && v > 0 && v < 20000 ? v : undefined);
const photos = (input, def) =>
  (Array.isArray(input) ? input : def).slice(0, 200).map((p) => ({
    image: picture(p?.image),
    caption: str(p?.caption, "", 300),
    w: side(p?.w),
    h: side(p?.h),
  }));

function story(input) {
  const s = input && typeof input === "object" ? input : {};
  const d = DEFAULTS.story;
  return {
    tag: str(s.tag, d.tag, 80),
    title: str(s.title, d.title, 200),
    lead: str(s.lead, d.lead, 500),
    // the old placeholder may be stored in an earlier save
    text: s.text === "Our story is coming soon." ? d.text : str(s.text, d.text, 20000),
    landscapes: photos(s.landscapes, d.landscapes),
    works: photos(s.works, d.works),
    motto: str(s.motto, d.motto, 200),
    sources: str(s.sources, d.sources, 2000),
  };
}

// Shapes whatever comes in (an old save, an admin request) into the full
// content object, so the pages never meet a missing field.
export function normalize(input) {
  const c = input && typeof input === "object" ? input : {};
  return {
    contact: {
      // the old placeholder address may be stored in an earlier save
      email: c.contact?.email === "info@kolkheti.ge" ? DEFAULTS.contact.email : str(c.contact?.email, DEFAULTS.contact.email, 200),
      phone: str(c.contact?.phone, DEFAULTS.contact.phone, 60),
    },
    home: {
      signupTitle: str(c.home?.signupTitle, DEFAULTS.home.signupTitle, 200),
      signupLead: str(c.home?.signupLead, DEFAULTS.home.signupLead),
      exhibitionDate: day(c.home?.exhibitionDate, DEFAULTS.home.exhibitionDate),
      exhibitionAddress: str(c.home?.exhibitionAddress, DEFAULTS.home.exhibitionAddress, 200),
    },
    social: {
      facebook: link(c.social?.facebook),
      instagram: link(c.social?.instagram),
      tiktok: link(c.social?.tiktok),
      x: link(c.social?.x),
    },
    story: story(c.story),
    artists: section(c.artists, DEFAULTS.artists, artist),
    jewelry: {
      ...section(c.jewelry, DEFAULTS.jewelry),
      soon: str(c.jewelry?.soon, DEFAULTS.jewelry.soon, 300),
    },
  };
}
