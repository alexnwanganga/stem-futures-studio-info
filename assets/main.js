(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  $("#yr").textContent = new Date().getFullYear();

  // progress of an element scrolled through its own height (0..1)
  const through = (el) => {
    const r = el.getBoundingClientRect();
    return clamp(-r.top / (r.height - innerHeight));
  };

  /* ---------- reveal on enter ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("in");
      io.unobserve(e.target);
    });
  }, { threshold: 0.15 });
  $$(".reveal").forEach((el) => io.observe(el));

  /* ---------- counters ---------- */
  const countIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target, end = +el.dataset.count, suf = el.dataset.suffix || "";
      const t0 = performance.now();
      const tick = (t) => {
        const k = reduce ? 1 : clamp((t - t0) / 1400);
        el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3))) + suf;
        if (k < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      countIO.unobserve(el);
    });
  }, { threshold: 0.6 });
  $$("[data-count]").forEach((el) => countIO.observe(el));

  /* ---------- career world steps ---------- */
  const map = $(".map-frame");
  const stepIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const n = e.target.dataset.step;
      $$(".step").forEach((s) => s.classList.toggle("active", s === e.target));
      map.className = "map-frame s" + n;
    });
  }, { rootMargin: "-45% 0px -45% 0px" });
  $$(".step").forEach((s) => stepIO.observe(s));

  /* ---------- chat plays when visible ---------- */
  const chat = $("#chat");
  const chatIO = new IntersectionObserver((entries) => {
    if (!entries[0].isIntersecting) return;
    chatIO.disconnect();
    [...chat.children].forEach((m, i) => setTimeout(() => m.classList.add("show"), reduce ? 0 : 400 + i * 900));
  }, { threshold: 0.2 });
  chatIO.observe(chat);

  /* ---------- typed game prompt ---------- */
  const typed = $("#typed");
  const text = "Make a game where students design a bridge and test how much weight it holds.";
  const typeIO = new IntersectionObserver((entries) => {
    if (!entries[0].isIntersecting) return;
    typeIO.disconnect();
    if (reduce) { typed.textContent = text; return; }
    let i = 0;
    const id = setInterval(() => { typed.textContent = text.slice(0, ++i); if (i >= text.length) clearInterval(id); }, 32);
  }, { threshold: 0.8 });
  typeIO.observe($(".prompt"));

  /* ---------- nav active link ---------- */
  const links = $$(".nav nav a");
  const secIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id));
    });
  }, { rootMargin: "-50% 0px -50% 0px" });
  links.forEach((a) => { const s = $(a.getAttribute("href")); s && secIO.observe(s); });

  /* ---------- scroll-linked effects ---------- */
  const nav = $(".nav"), bar = $(".progress span"), hero = $(".hero-inner"), heroArt = $(".hero-art");
  const people = $(".people"), buddy = $(".buddy");
  const hs = $("#pages"), track = $("#track"), cards = $$(".card");
  const pipe = $("#pipeline"), steps = $$("#pipeline li");
  const layersSec = $("#safety"), layers = $$(".layer");
  layers.forEach((l, i) => l.style.setProperty("--i", i));

  let ticking = false;
  const onScroll = () => {
    ticking = false;
    const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    bar.style.setProperty("--p", max ? y / max : 0);
    nav.classList.toggle("scrolled", y > 40);

    document.documentElement.style.setProperty("--e", clamp(y / (innerHeight * 0.9)));
    document.documentElement.style.setProperty("--sky", clamp((y - innerHeight * 0.9) / (innerHeight * 1.1)));
    if (!reduce) {
      hero.style.setProperty("--hy", y * 0.35);
      heroArt.style.setProperty("--hp", y);
    }

    buddy.classList.toggle("on", y > innerHeight * 1.2 && y < max - innerHeight * 0.6);
    const pr2 = people.getBoundingClientRect();
    people.style.setProperty("--pp2", clamp((innerHeight - pr2.top) / (pr2.height + innerHeight * 0.25)));

    // horizontal cards
    const p = through(hs);
    const dist = track.scrollWidth - innerWidth;
    track.style.setProperty("--x", -p * Math.max(0, dist));
    cards.forEach((c, i) => c.style.setProperty("--r", reduce ? 0 : Math.sin(p * 6 + i) * 2.5));

    // pipeline
    const pr = pipe.getBoundingClientRect();
    const pp = clamp((innerHeight * 0.85 - pr.top) / (pr.height + innerHeight * 0.35));
    pipe.style.setProperty("--pp", pp);
    steps.forEach((s, i) => s.classList.toggle("on", pp > i / steps.length + 0.05));

    // safety layers
    const lp = through(layersSec);
    layers.forEach((l, i) => l.classList.toggle("on", lp > i / (layers.length + 0.5)));
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener("resize", onScroll);
  onScroll();

  /* ---------- starfield ---------- */
  const cv = $("#stars"), ctx = cv.getContext("2d");
  let stars = [], W, H;
  const size = () => {
    const dpr = devicePixelRatio || 1;
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    stars = Array.from({ length: Math.round(W * H / 3500) }, () => ({
      x: Math.random() * W, y: Math.random() * H, z: Math.random() * 1.5 + 0.3, t: Math.random() * 6,
    }));
  };
  const colors = ["#ffffff", "#ffffff", "#bfe9ff", "#d9ffe4", "#fff3b0"];
  const draw = (t) => {
    ctx.clearRect(0, 0, W, H);
    for (const s of stars) {
      const yy = ((s.y - scrollY * s.z * 0.12) % H + H) % H;
      ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t / 1500 + s.t));
      ctx.fillStyle = colors[Math.floor(s.t) % colors.length];
      ctx.beginPath(); ctx.arc(s.x, yy, s.z * 0.9, 0, 7); ctx.fill();
    }
    if (!reduce) requestAnimationFrame(draw);
  };
  size(); addEventListener("resize", size); requestAnimationFrame(draw);
})();
