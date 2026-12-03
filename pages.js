/* Shared behaviour for the catalogue pages: content from /admin, the detail
   sheet, reveal on scroll, and the scroll progress line in the header. */
(() => {
  const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // ---------- Content ----------
  // The HTML ships with the original copy, so the page reads fine before (or
  // without) this; once /api/content answers, the admin's version replaces it.
  const page = document.body.dataset.page;
  const slot = (name) => document.querySelector(`[data-c="${name}"]`);

  function card(it, i) {
    const no = String(i + 1).padStart(2, "0");
    const mark = ROMAN[i] || String(i + 1);
    const pic = it.image
      ? `<img class="card__img" src="${esc(it.image)}" alt="${esc(it.name)}" loading="lazy">`
      : `<div class="card__ph">${mark}</div>`;
    return `
      <article class="card" style="--a:${esc(it.a)}; --b:${esc(it.b)}">
        <div class="card__frame">
          ${pic}
          <span class="tag card__no">${no}</span>
        </div>
        <div class="card__body">
          <h2 class="card__name">${esc(it.name)}</h2>
          <div class="card__rule"></div>
          ${it.medium ? `<p class="tag card__medium">${esc(it.medium)}</p>` : ""}
          ${it.note ? `<p class="card__note">${esc(it.note)}</p>` : ""}
          <button class="card__cta" type="button" data-view data-mark="${mark}">View</button>
        </div>
      </article>`;
  }

  // ---------- Artist card ----------
  // The address of an artist's own page comes from the name; the position in the
  // list stands in when there is no name
  const slug = (it, i) => String(it.name || "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "") || String(i + 1);
  const shots = (it) => (it.gallery || []).filter((p) => p.image);
  const infoRows = (it) => (it.fields || []).filter((f) => f.value)
    .map((f) => `<div><dt>${esc(f.label)}</dt><dd>${esc(f.value)}</dd></div>`).join("");
  // A question with no answer yet keeps its empty line, as on a printed card
  const questionList = (it) => {
    const list = (it.qa || []).filter((x) => x.q);
    return list.length ? `<ol class="acard__q">${list.map((x) =>
      `<li><div class="acard__ask"><span>${esc(x.q)}</span>${x.a ? "" : "<i></i>"}</div>${x.a ? `<p>${esc(x.a)}</p>` : ""}</li>`).join("")}</ol>` : "";
  };
  const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

  function artistCard(it, i) {
    const more = it.video || shots(it).length;
    const href = `/artist?a=${encodeURIComponent(slug(it, i))}`;
    // Without a photo, the first frame of the video stands in for it
    const photo = it.image
      ? `<img src="${esc(it.image)}" alt="${esc(it.name)}" loading="lazy">`
      : it.video
        ? `<video src="${esc(it.video)}#t=0.1" preload="metadata" muted playsinline></video>`
        : `<span>${esc((it.name || "").charAt(0))}</span>`;
    return `
      <article class="acard"${more ? ` data-href="${href}"` : ""}${it.video ? ` data-video="${esc(it.video)}"` : ""}>
        <header class="acard__head">
          <div class="acard__titles">
            <span class="acard__brand">Maison Colchia</span>
            <span class="acard__kind">Artist Card · Georgia</span>
          </div>
          ${more ? `<a class="acard__go" href="${href}" aria-label="Video and gallery of ${esc(it.name)}">${ARROW}</a>` : ""}
        </header>
        <div class="acard__top">
          <div class="acard__photo">
            ${photo}
            ${it.video ? `<button class="acard__watch" type="button" data-watch aria-label="Watch the video of ${esc(it.name)}"><b></b><span>Watch video</span></button>` : ""}
          </div>
          <div class="acard__info">
            <h2>${esc(it.name)}</h2>
            ${it.role ? `<p class="acard__role">${esc(it.role)}</p>` : ""}
            <dl>${infoRows(it)}</dl>
          </div>
        </div>
        ${questionList(it)}
      </article>`;
  }

  const player = (src, poster) => {
    const v = document.createElement("video");
    if (poster) v.poster = poster;
    v.src = src;
    v.controls = true;
    v.autoplay = true;
    v.playsInline = true;
    return v;
  };

  // The photo plays the video right on the card; the arrow, or the rest of the
  // card, leads to the artist's page
  document.addEventListener("click", (e) => {
    const card = e.target.closest(".acard");
    if (!card || e.target.closest("a")) return;
    if (card.dataset.video && e.target.closest(".acard__photo")) {
      if (card.classList.contains("is-playing")) return; // the player's own controls
      document.querySelectorAll(".acard video[controls]").forEach((v) => v.pause());
      card.classList.add("is-playing");
      const box = card.querySelector(".acard__photo");
      box.replaceChildren(player(card.dataset.video, box.querySelector("img")?.src));
      return;
    }
    if (card.dataset.href && !String(window.getSelection())) location.href = card.dataset.href;
  });

  // ---------- Artist page ----------
  function renderArtist(s) {
    const want = new URLSearchParams(location.search).get("a");
    const i = s.items.findIndex((it, n) => slug(it, n) === want);
    const box = slot("artist");
    if (i < 0) { box.innerHTML = `<p class="apage__none">This artist was not found.</p>`; return; }
    const it = s.items[i];
    const list = shots(it);
    box.innerHTML = `
      <h1>${esc(it.name)}</h1>
      ${list.length ? `<section><h2>Gallery</h2><div class="apage__gallery">${list.map((p) =>
        `<figure><button type="button" data-zoom="${esc(p.image)}"><img src="${esc(p.image)}" alt="${esc(p.caption || it.name)}"${p.w && p.h ? ` width="${p.w}" height="${p.h}"` : ""} loading="lazy" decoding="async"></button>${p.caption ? `<figcaption>${esc(p.caption)}</figcaption>` : ""}</figure>`).join("")}</div></section>` : ""}
      ${it.video ? `<section><h2>Video</h2><video class="apage__video" src="${esc(it.video)}${it.image ? `" poster="${esc(it.image)}` : "#t=0.1"}" controls playsinline preload="metadata"></video></section>` : ""}`;
    document.title = `${it.name} - Maison Colchia`;
  }

  // A gallery photo opens large; a click or Escape closes it
  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-zoom]");
    if (!btn) return;
    const el = document.createElement("button");
    el.type = "button";
    el.className = "zoom";
    el.setAttribute("aria-label", "Close photo");
    const img = new Image();
    img.src = btn.dataset.zoom;
    img.alt = "";
    el.append(img);
    const close = () => { el.remove(); document.body.style.overflow = ""; document.removeEventListener("keydown", key); btn.focus(); };
    const key = (ev) => { if (ev.key === "Escape") close(); };
    el.addEventListener("click", close);
    document.addEventListener("keydown", key);
    document.body.append(el);
    document.body.style.overflow = "hidden";
    el.focus();
  });

  function renderStory(s) {
    // An emptied field disappears from the page instead of leaving a gap
    const put = (name, text) => { const el = slot(name); el.textContent = text; el.hidden = !text; };
    const gallery = (name, list) => {
      const el = slot(name);
      const shown = list.filter((p) => p.image);
      el.innerHTML = shown.map((p) =>
        `<figure><img src="${esc(p.image)}" alt="${esc(p.caption)}" loading="lazy">${p.caption ? `<figcaption>${esc(p.caption)}</figcaption>` : ""}</figure>`).join("");
      el.hidden = !shown.length;
    };
    put("tag", s.tag);
    put("title", s.title);
    put("lead", s.lead);
    put("motto", s.motto);
    put("sources", s.sources);
    slot("text").innerHTML = s.text.split(/\n\s*\n/).map((p) => `<p>${esc(p)}</p>`).join("");
    gallery("landscapes", s.landscapes);
    gallery("works", s.works);
    document.title = `${s.title} - Maison Colchia`;
  }

  function render(c) {
    if (page === "story") return c.story && renderStory(c.story);
    if (page === "artist") return c.artists && renderArtist(c.artists);
    const s = c[page];
    if (!s) return;
    // Jewelry shows only a message until at least one collection has a photo
    if (page === "jewelry") {
      const full = s.items.some((it) => it.image);
      slot("soonBox").hidden = full;
      document.querySelectorAll("[data-full]").forEach((el) => { el.hidden = !full; });
      slot("soon").textContent = s.soon;
    }
    const set = (name, text) => { const el = slot(name); if (el) el.textContent = text; };
    set("tag", s.tag);
    set("title", s.title);
    set("intro", s.intro);
    set("closingTitle", s.closingTitle);
    set("closingText", s.closingText);
    const meta = slot("meta");
    if (meta) meta.innerHTML = s.meta.map((m) => `<span><b>${esc(m.value)}</b>${esc(m.label)}</span>`).join("");
    const items = slot("items");
    if (items) items.innerHTML = s.items.map(page === "artists" ? artistCard : card).join("");
    const mail = slot("email");
    if (mail && c.contact?.email) mail.href = "mailto:" + c.contact.email;
    document.title = `${s.title} - Maison Colchia`;
  }

  const ready = page
    ? fetch("/api/content").then((r) => (r.ok ? r.json() : null)).then((c) => c && render(c)).catch(() => {})
    : Promise.resolve();

  // ---------- Detail sheet ----------
  const detail = document.getElementById("detail");

  if (detail) {
    const frame = detail.querySelector(".detail__frame");
    const mark = frame.querySelector("span");
    const title = detail.querySelector(".detail__body strong");
    const note = detail.querySelector(".detail__body small");
    const close = detail.querySelector(".detail__close");
    let lastFocused = null;

    function open(card) {
      lastFocused = document.activeElement;

      // Carry the card's own tint (or photo) over so the sheet reads as the
      // same piece rather than a generic panel.
      const tint = getComputedStyle(card);
      frame.style.setProperty("--a", tint.getPropertyValue("--a"));
      frame.style.setProperty("--b", tint.getPropertyValue("--b"));
      frame.querySelector("img")?.remove();
      const img = card.querySelector(".card__img");
      if (img) {
        const big = document.createElement("img");
        big.src = img.src;
        big.alt = img.alt;
        frame.prepend(big);
        mark.textContent = "";
      } else {
        mark.textContent = card.querySelector(".card__ph")?.textContent.trim() || "";
      }

      title.textContent = card.querySelector(".card__name").textContent.trim();
      note.textContent = [
        card.querySelector(".card__medium")?.textContent.trim(),
        card.querySelector(".card__note")?.textContent.trim(),
      ].filter(Boolean).join(" · ");

      detail.dataset.open = "true";
      document.body.style.overflow = "hidden";
      close.focus();
    }

    function hide() {
      detail.dataset.open = "false";
      document.body.style.overflow = "";
      lastFocused?.focus();
    }

    // Delegated, because the cards are re-rendered once content arrives
    document.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-view]");
      if (btn) open(btn.closest(".card"));
    });

    close.addEventListener("click", hide);
    detail.addEventListener("click", (e) => {
      if (e.target === detail) hide();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && detail.dataset.open === "true") hide();
    });
  }

  // ---------- Scroll progress ----------
  const progress = document.querySelector(".progress");
  if (progress) {
    let ticking = false;
    const paint = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
      progress.style.setProperty("--p", (p * 100).toFixed(2) + "%");
      ticking = false;
    };
    window.addEventListener("scroll", () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(paint);
    }, { passive: true });
    paint();
    ready.then(paint);
  }

  // ---------- Reveal on scroll ----------
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (still || !("IntersectionObserver" in window)) return;

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.remove("will-reveal");
      io.unobserve(entry.target);
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });

  // Start after the content swap so the new cards are the ones that reveal
  ready.then(() => {
    document.querySelectorAll(".card, .acard").forEach((c) => {
      c.classList.add("will-reveal");
      io.observe(c);
    });
  });
})();
