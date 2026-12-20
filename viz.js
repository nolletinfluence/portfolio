(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const T = { text: "#edebe6", text2: "#a0a4aa", line: "rgba(237,235,230,0.12)", line2: "rgba(237,235,230,0.24)", s2: "#15171b", bg: "#000" };
  const SETTLE = 0.86;

  const svg = (body, style) =>
    `<svg viewBox="0 0 600 300" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><style>${style}</style>${body}</svg>`;

  const cyc = (name, dur, frames) =>
    `@keyframes ${name}{${frames}} .${name}{animation:${name} ${dur}s cubic-bezier(.2,.8,.2,1) infinite}`;

  const appear = (name, at, dur = 8) =>
    cyc(name, dur, `0%,${at}%{opacity:0;transform:translateY(8px)}${at + 4}%,90%{opacity:1;transform:none}96%,100%{opacity:0}`);

  const say = (ru, en) => `data-i18n-ru="${ru}" data-i18n-en="${en}"`;

  const B = {};

  B.p2p = () => {
    const c = "#ffd23f";
    const xs = [70, 223, 377, 530];
    const labels = [["Ордер", "Order"], ["Эскроу", "Escrow"], ["Оплата", "Paid"], ["Готово", "Released"]];
    const stops = [22, 40, 58, 76];
    let st = appear("p-b1", 0) + appear("p-b2", 10) + appear("p-plus", 78);
    st += cyc("p-prog", 8, `0%,22%{transform:scaleX(0)}76%,92%{transform:scaleX(1)}98%,100%{transform:scaleX(0)}`);
    stops.forEach((s, i) => (st += cyc(`p-n${i}`, 8, `0%,${s - 1}%{fill:${T.bg};stroke:${T.line2}}${s}%,92%{fill:${c};stroke:${c}}98%,100%{fill:${T.bg};stroke:${T.line2}}`)));
    st += `.p-prog{transform-box:fill-box;transform-origin:left}`;
    const nodes = xs
      .map((x, i) => `<circle class="p-n${i}" cx="${x}" cy="224" r="10" fill="${c}" stroke="${c}" stroke-width="2"/>
        <text x="${x}" y="268" text-anchor="middle" class="vm" ${say(...labels[i])}>${labels[i][0]}</text>`)
      .join("");
    return svg(
      `<g class="p-b1"><rect x="30" y="28" width="236" height="56" rx="16" fill="${T.s2}" stroke="${T.line}"/>
        <text x="52" y="64" class="vt" ${say("Продам 500 USDT", "Selling 500 USDT")}>Продам 500 USDT</text></g>
       <g class="p-b2"><rect x="70" y="100" width="300" height="56" rx="16" fill="${c}"/>
        <text x="92" y="136" class="vt" style="fill:#0a0a0a" ${say("Беру, открываю сделку", "Deal, opening escrow")}>Беру, открываю сделку</text></g>
       <rect x="400" y="28" width="170" height="128" rx="16" fill="${T.s2}" stroke="${T.line}"/>
       <text x="422" y="62" class="vm" ${say("Кошелёк", "Wallet")}>Кошелёк</text>
       <text class="p-plus vm" x="548" y="62" text-anchor="end" style="fill:${c}">+500</text>
       <text x="422" y="106" class="vb">10 000</text>
       <text x="422" y="138" class="vm">USDT</text>
       <line x1="70" x2="530" y1="224" y2="224" stroke="${T.line2}" stroke-width="2"/>
       <rect class="p-prog" x="70" y="223" width="460" height="2" fill="${c}"/>
       ${nodes}`,
      st,
    );
  };

  B.send = () => {
    const c = "#5b8cff";
    let st = appear("s-b1", 0) + appear("s-b2", 14) + appear("s-t1", 30) + appear("s-t2", 46) + appear("s-read", 62);
    st += `@keyframes s-dot{0%,60%,100%{transform:translateY(0);opacity:.5}30%{transform:translateY(-5px);opacity:1}} .s-dot{transform-box:fill-box;animation:s-dot 1.2s ease-in-out infinite}`;
    const rings = Array.from({ length: 5 }, (_, i) => {
      const x = 56 + i * 60;
      return `<circle cx="${x}" cy="50" r="23" fill="none" stroke="${i < 3 ? c : T.line2}" stroke-width="3"/>
              <circle cx="${x}" cy="50" r="17" fill="${T.s2}"/>`;
    }).join("");
    const tick = (x, cls) => `<path class="${cls}" d="M${x} 186 l5 5 l10 -11" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`;
    return svg(
      `${rings}
       <g class="s-b1"><rect x="30" y="96" width="230" height="56" rx="16" fill="${T.s2}" stroke="${T.line}"/>
        <text x="52" y="132" class="vt" ${say("Созвон в 9:00?", "Call at 9:00?")}>Созвон в 9:00?</text></g>
       <g class="s-b2"><rect x="270" y="158" width="300" height="56" rx="16" fill="${c}"/>
        <text x="292" y="194" class="vt" style="fill:#fff" ${say("Да, кидай ссылку", "Yes, send the link")}>Да, кидай ссылку</text>
        ${tick(520, "s-t1")}${tick(530, "s-t2")}</g>
       <text class="s-read vm" x="570" y="252" text-anchor="end" ${say("прочитано", "read")}>прочитано</text>
       <rect x="30" y="230" width="84" height="44" rx="16" fill="${T.s2}" stroke="${T.line}"/>
       <circle class="s-dot" cx="56" cy="252" r="5" fill="${T.text2}"/>
       <circle class="s-dot" cx="72" cy="252" r="5" fill="${T.text2}" style="animation-delay:.15s"/>
       <circle class="s-dot" cx="88" cy="252" r="5" fill="${T.text2}" style="animation-delay:.3s"/>`,
      st,
    );
  };

  B.bd = () => {
    const c = "#3b82f6";
    const rows = [["Prompting", 1], ["Agents", 0.72], ["RAG", 0.44]];
    const link = "M450 96 C450 136 490 132 490 170";
    let st = "";
    rows.forEach((r, i) => (st += cyc(`b-r${i}`, 7, `0%,${8 + i * 8}%{transform:scaleX(0)}${40 + i * 8}%,90%{transform:scaleX(${r[1]})}97%,100%{transform:scaleX(0)}`) + `.b-r${i}{transform-box:fill-box;transform-origin:left}`));
    const list = rows
      .map((r, i) => {
        const y = 58 + i * 80;
        return `<text x="30" y="${y}" class="vt">${r[0]}</text>
          <text x="310" y="${y}" class="vm" text-anchor="end">${Math.round(r[1] * 100)}%</text>
          <rect x="30" y="${y + 18}" width="280" height="8" rx="4" fill="${T.text}" fill-opacity=".08"/>
          <rect class="b-r${i}" x="30" y="${y + 18}" width="280" height="8" rx="4" fill="${i === 0 ? c : T.text}" fill-opacity="${i === 0 ? 1 : 0.45}"/>`;
      })
      .join("");
    const pk = `<circle r="5" fill="${c}"><animateMotion dur="2.4s" repeatCount="indefinite" path="${link}"/></circle>
         <circle r="5" fill="${T.text}"><animateMotion dur="2.4s" repeatCount="indefinite" keyPoints="1;0" keyTimes="0;1" calcMode="linear" path="${link}"/></circle>`;
    return svg(
      `${list}
       <path d="${link}" fill="none" stroke="${T.line2}" stroke-width="2"/>
       <rect x="370" y="40" width="160" height="56" rx="14" fill="${T.s2}" stroke="${T.line}"/>
       <text x="450" y="76" text-anchor="middle" class="vt" style="fill:${T.text}">BestDevs</text>
       <rect x="410" y="170" width="160" height="56" rx="14" fill="${T.s2}" stroke="${c}"/>
       <text x="490" y="206" text-anchor="middle" class="vt" style="fill:${T.text}">LearnHouse</text>
       ${pk}
       <text x="570" y="268" text-anchor="end" class="vm" ${say("синк прогресса", "progress sync")}>синк прогресса</text>`,
      st,
    );
  };

  B.carpal = () => {
    const c = "#ff3b30";
    const route = "M70 250 L70 190 L200 190 L200 120 L330 120 L330 80 L470 80 L470 64";
    const st = `@keyframes c-draw{0%{stroke-dashoffset:1}60%,92%{stroke-dashoffset:0}100%{stroke-dashoffset:1}} .c-route{stroke-dasharray:1;animation:c-draw 6s cubic-bezier(.2,.8,.2,1) infinite}`;
    const streets = ["M0 190 H600", "M0 120 H600", "M0 80 H600", "M70 0 V300", "M200 0 V300", "M330 0 V300", "M470 0 V300"]
      .map((d) => `<path d="${d}" stroke="${T.line}" stroke-width="2" fill="none"/>`)
      .join("");
    return svg(
      `${streets}
       <path d="M0 24 L600 150" stroke="${T.line}" stroke-width="10" fill="none"/>
       <path class="c-route" pathLength="1" d="${route}" fill="none" stroke="${c}" stroke-width="4" stroke-linejoin="round"/>
       <circle cx="70" cy="250" r="8" fill="#000" stroke="${c}" stroke-width="3"/>
       <path d="M470 64 m0 -30 c-11 0 -19 8 -19 18 c0 13 19 28 19 28 s19 -15 19 -28 c0 -10 -8 -18 -19 -18z" fill="${c}"/>
       <circle cx="470" cy="52" r="6" fill="#000"/>
       <circle r="9" fill="${T.text}" stroke="#000" stroke-width="4"><animateMotion dur="6s" repeatCount="indefinite" keyPoints="0;1;1;0" keyTimes="0;0.6;0.92;1" calcMode="linear" path="${route}"/></circle>
       <rect x="300" y="200" width="270" height="76" rx="14" fill="${T.s2}" stroke="${T.line}"/>
       <text x="320" y="230" class="vm" ${say("Бишкек → Иссык-Куль", "Bishkek → Issyk-Kul")}>Бишкек → Иссык-Куль</text>
       <text x="320" y="260" class="vt" style="fill:${T.text}" ${say("3 дня, с водителем", "3 days, with driver")}>3 дня, с водителем</text>`,
      st,
    );
  };

  B.younee = () => {
    const c = "#f0245a";
    const N = 13;
    let seed = 7;
    const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    const corner = (r, k) => (r < 7 && k < 7) || (r < 7 && k >= N - 7) || (r >= N - 7 && k < 7);
    const ring = (a, b) => {
      const m = Math.max(Math.abs(a - 3), Math.abs(b - 3));
      return m === 3 || m <= 1;
    };
    const finder = (r, k) => (r < 7 && k < 7 ? ring(r, k) : r < 7 ? ring(r, k - (N - 7)) : ring(r - (N - 7), k));
    const s = 11;
    const ox = 74;
    const oy = 79;
    let cells = "";
    for (let r = 0; r < N; r++)
      for (let k = 0; k < N; k++) {
        const fixed = corner(r, k);
        if (!(fixed ? finder(r, k) : rnd() > 0.5)) continue;
        const d = fixed ? 0 : Math.round(rnd() * 30) / 10;
        cells += `<rect class="y-q" style="animation-delay:${d}s" x="${ox + k * s}" y="${oy + r * s}" width="${s + 0.3}" height="${s + 0.3}"/>`;
      }
    const st = `@keyframes y-q{0%,5%{opacity:0}20%,88%{opacity:1}96%,100%{opacity:0}} .y-q{animation:y-q 6s steps(1) infinite}`;
    const ticket = "M40 50 h520 v80 a20 20 0 0 0 0 40 v80 h-520 v-80 a20 20 0 0 0 0 -40 z";
    return svg(
      `<path d="${ticket}" fill="${T.s2}" stroke="${T.line2}"/>
       <rect x="62" y="67" width="167" height="167" rx="12" fill="#fff"/>
       <g fill="#0a0a0a" shape-rendering="crispEdges">${cells}</g>
       <line x1="262" x2="262" y1="66" y2="234" stroke="${T.line2}" stroke-dasharray="4 6"/>
       <text x="292" y="100" class="vm" ${say("12 июня", "June 12")}>12 июня</text>
       <text x="292" y="146" class="vb">19:00</text>
       <text x="292" y="182" class="vt" ${say("Ряд 4, место 12", "Row 4, seat 12")}>Ряд 4, место 12</text>
       <rect x="292" y="198" width="172" height="34" rx="9" fill="${c}"/>
       <text x="378" y="221" text-anchor="middle" class="vm" style="fill:#fff" ${say("Билет активен", "Ticket active")}>Билет активен</text>`,
      st,
    );
  };

  function globe(el) {
    const c = el.appendChild(document.createElement("canvas"));
    const ctx = c.getContext("2d");
    const N = 700;
    const pts = [];
    const ga = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      pts.push([Math.cos(ga * i) * r, y, Math.sin(ga * i) * r]);
    }
    let w = 0;
    let h = 0;
    let a = 0.6;
    let until = 0;
    let raf = 0;
    function size() {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = el.clientWidth;
      h = el.clientHeight;
      c.width = w * dpr;
      c.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    }
    function draw() {
      ctx.clearRect(0, 0, w, h);
      const R = Math.min(w, h) * 0.36;
      const cx = w / 2;
      const cy = h / 2;
      ctx.strokeStyle = "rgba(255,90,31,0.55)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(cx, cy, R * 1.5, R * 0.32, -0.25, 0, Math.PI * 2);
      ctx.stroke();
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const ct = Math.cos(0.35);
      const stl = Math.sin(0.35);
      for (const [x, y, z] of pts) {
        const x1 = x * ca + z * sa;
        const z1 = -x * sa + z * ca;
        const y2 = y * ct - z1 * stl;
        const z2 = y * stl + z1 * ct;
        if (z2 < -0.15) continue;
        const front = (z2 + 0.15) / 1.15;
        const lit = x1 < -0.2 && y2 < 0.1;
        ctx.fillStyle = lit ? `rgba(255,90,31,${0.35 + front * 0.65})` : `rgba(237,235,230,${0.1 + front * 0.6})`;
        const s = 1.2 + front * 1.6;
        ctx.fillRect(cx + x1 * R - s / 2, cy + y2 * R - s / 2, s, s);
      }
    }
    function tick(t) {
      const left = until - t;
      a += 0.002 + 0.01 * Math.min(1, Math.max(0, left / 2000));
      draw();
      raf = left > 0 ? requestAnimationFrame(tick) : 0;
    }
    new ResizeObserver(size).observe(el);
    return {
      start() {},
      settle() {},
      play() {
        if (reduce) return;
        until = performance.now() + 6000;
        if (!raf) raf = requestAnimationFrame(tick);
      },
    };
  }

  function scene(el) {
    const root = el.querySelector("svg");
    const anims = () => el.getAnimations({ subtree: true });
    const len = (a) => a.effect.getTiming().duration;
    const longest = () => Math.max(0, ...anims().map(len)) * SETTLE;
    let timers = [];
    const clear = () => {
      timers.forEach(clearTimeout);
      timers = [];
    };
    const hold = (a) => {
      a.pause();
      a.currentTime = len(a) * SETTLE;
    };
    return {
      start() {
        anims().forEach((a) => {
          a.pause();
          a.currentTime = 0;
        });
        root.pauseAnimations();
        root.setCurrentTime(0);
      },
      settle() {
        clear();
        anims().forEach(hold);
        root.pauseAnimations();
        root.setCurrentTime(longest() / 1000);
      },
      play() {
        clear();
        anims().forEach((a) => {
          a.currentTime = 0;
          a.play();
          timers.push(setTimeout(() => hold(a), len(a) * SETTLE));
        });
        const end = longest();
        root.setCurrentTime(0);
        root.unpauseAnimations();
        timers.push(
          setTimeout(() => {
            root.pauseAnimations();
            root.setCurrentTime(end / 1000);
          }, end),
        );
      },
    };
  }

  const players = new Map();
  document.querySelectorAll(".viz").forEach((el) => {
    const k = el.dataset.viz;
    if (k === "mervey") players.set(el, globe(el));
    else if (B[k]) {
      el.innerHTML = B[k]();
      players.set(el, scene(el));
    }
  });

  players.forEach((p) => (reduce ? p.settle() : p.start()));

  if (!reduce) {
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          players.get(e.target).play();
          io.unobserve(e.target);
        }),
      { threshold: 0.45 },
    );
    players.forEach((p, el) => {
      io.observe(el);
      el.closest(".work")?.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && p.play());
    });
  }

  window.vizLang = (lang) =>
    document.querySelectorAll(".viz [data-i18n-ru]").forEach((t) => (t.textContent = t.getAttribute(`data-i18n-${lang}`)));
})();
