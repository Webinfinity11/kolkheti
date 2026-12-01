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
  const ROWS = [["born", "Born"], ["lives", "Lives"], ["education", "Educ"], ["style", "Style"], ["shows", "Shows"], ["prize", "Prize"], ["note", "About"]];

  function artistCard(it) {
    const rows = ROWS.filter(([k]) => it[k]).map(([k, label]) => `<div><dt>${label}</dt><dd>${esc(it[k])}</dd></div>`).join("");
    const questions = (it.questions || "").split("\n").map((q) => q.trim()).filter(Boolean);
    // Without a photo, the first frame of the video stands in for it
    const photo = it.image
      ? `<img src="${esc(it.image)}" alt="${esc(it.name)}" loading="lazy">`
      : it.video
        ? `<video src="${esc(it.video)}#t=0.1" preload="metadata" muted playsinline></video>`
        : `<span>${esc((it.name || "").charAt(0))}</span>`;
    return `
      <article class="acard"${it.video ? ` data-video="${esc(it.video)}"` : ""}>
        <header class="acard__head">
          <span class="acard__brand">Maison Colchia</span>
          <span class="acard__kind">Artist Card · Georgia</span>
          ${it.video ? `<button class="acard__go" type="button" data-open aria-label="Open the video of ${esc(it.name)}">→</button>` : ""}
        </header>
        <div class="acard__top">
          <div class="acard__photo">
            ${photo}
            ${it.video ? `<button class="acard__watch" type="button" data-watch><b>▶</b> Watch the video</button>` : ""}
          </div>
          <div class="acard__info">
            <h2>${esc(it.name)}</h2>
            ${it.role ? `<p class="acard__role">${esc(it.role)}</p>` : ""}
            <dl>${rows}</dl>
          </div>
        </div>
        ${questions.length ? `<ol class="acard__q">${questions.map((q) => `<li><span>${esc(q.replace(/^\d+[.)]\s*/, ""))}</span><i></i></li>`).join("")}</ol>` : ""}
      </article>`;
  }

  const player = (src) => {
    const v = document.createElement("video");
    v.src = src;
    v.controls = true;
    v.autoplay = true;
    v.playsInline = true;
    return v;
  };

  // The large view: back button, the name, the video
  function openViewer(card) {
    const back = document.activeElement;
    document.querySelectorAll(".acard video").forEach((v) => v.pause());
    const el = document.createElement("div");
    el.className = "viewer";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "true");
    el.innerHTML = `<div class="viewer__in">
      <button class="viewer__back" type="button">← Back to the artist card</button>
      <h2></h2>
      <div class="viewer__stage"></div>
    </div>`;
    el.querySelector("h2").textContent = card.querySelector("h2").textContent;
    el.querySelector(".viewer__stage").append(player(card.dataset.video));
    const close = () => {
      el.remove();
      document.body.style.overflow = "";
      document.removeEventListener("keydown", key);
      back?.focus?.();
    };
    const key = (e) => { if (e.key === "Escape") close(); };
    el.querySelector(".viewer__back").addEventListener("click", close);
    document.addEventListener("keydown", key);
    document.body.append(el);
    document.body.style.overflow = "hidden";
    el.querySelector(".viewer__back").focus();
  }

  // "Watch the video" plays inside the photo; the rest of the card opens the
  // large view
  document.addEventListener("click", (e) => {
    const card = e.target.closest(".acard[data-video]");
    if (!card) return;
    if (e.target.closest("[data-watch]")) {
      const box = card.querySelector(".acard__photo");
      box.replaceChildren(player(card.dataset.video));
      return;
    }
    // Leave the inline player's own controls alone
    if (e.target.closest("video[controls]")) return;
    openViewer(card);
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
