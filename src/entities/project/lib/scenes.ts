import type { Locale } from "@shared/i18n";
import type { SceneId } from "../model/types";

const C = {
  text: "#edebe6",
  text2: "#a0a4aa",
  line: "rgba(237,235,230,0.12)",
  line2: "rgba(237,235,230,0.24)",
  s2: "#15171b",
  bg: "#000",
  accent: "#ffd23f",
  ink: "#0a0a0a",
} as const;

const EASE = "cubic-bezier(.2,.8,.2,1)";

type Say = (ru: string, en: string) => string;

const frame = (body: string, style: string) =>
  `<svg viewBox="0 0 600 300" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false"><style>${style}</style>${body}</svg>`;

const loop = (name: string, seconds: number, frames: string) =>
  `@keyframes ${name}{${frames}}.${name}{animation:${name} ${seconds}s ${EASE} infinite}`;

const appear = (name: string, at: number, seconds = 8) =>
  loop(
    name,
    seconds,
    `0%,${at}%{opacity:0;transform:translateY(8px)}${at + 4}%,90%{opacity:1;transform:none}96%,100%{opacity:0}`,
  );

function p2p(say: Say): string {
  const c = C.accent;
  const xs = [70, 223, 377, 530];
  const labels = [say("Ордер", "Order"), say("Эскроу", "Escrow"), say("Оплата", "Paid"), say("Готово", "Released")];
  const stops = [22, 40, 58, 76];
  let style = appear("p-b1", 0) + appear("p-b2", 10) + appear("p-plus", 78);
  style += loop("p-prog", 8, "0%,22%{transform:scaleX(0)}76%,92%{transform:scaleX(1)}98%,100%{transform:scaleX(0)}");
  stops.forEach((s, i) => {
    style += loop(
      `p-n${i}`,
      8,
      `0%,${s - 1}%{fill:${C.bg};stroke:${C.line2}}${s}%,92%{fill:${c};stroke:${c}}98%,100%{fill:${C.bg};stroke:${C.line2}}`,
    );
  });
  style += ".p-prog{transform-box:fill-box;transform-origin:left}";
  const nodes = xs
    .map(
      (x, i) => `<circle class="p-n${i}" cx="${x}" cy="224" r="10" fill="${c}" stroke="${c}" stroke-width="2"/>
      <text x="${x}" y="268" text-anchor="middle" class="vm">${labels[i]}</text>`,
    )
    .join("");
  return frame(
    `<g class="p-b1"><rect x="30" y="28" width="236" height="56" rx="16" fill="${C.s2}" stroke="${C.line}"/>
      <text x="52" y="64" class="vt">${say("Продам 500 USDT", "Selling 500 USDT")}</text></g>
     <g class="p-b2"><rect x="70" y="100" width="300" height="56" rx="16" fill="${c}"/>
      <text x="92" y="136" class="vt" style="fill:${C.ink}">${say("Беру, открываю сделку", "Deal, opening escrow")}</text></g>
     <rect x="400" y="28" width="170" height="128" rx="16" fill="${C.s2}" stroke="${C.line}"/>
     <text x="422" y="62" class="vm">${say("Кошелёк", "Wallet")}</text>
     <text class="p-plus vm" x="548" y="62" text-anchor="end" style="fill:${c}">+500</text>
     <text x="422" y="106" class="vb">10 000</text>
     <text x="422" y="138" class="vm">USDT</text>
     <line x1="70" x2="530" y1="224" y2="224" stroke="${C.line2}" stroke-width="2"/>
     <rect class="p-prog" x="70" y="223" width="460" height="2" fill="${c}"/>
     ${nodes}`,
    style,
  );
}

function send(say: Say): string {
  const c = "#5b8cff";
  let style = appear("s-b1", 0) + appear("s-b2", 14) + appear("s-t1", 30) + appear("s-t2", 46) + appear("s-read", 62);
  style +=
    "@keyframes s-dot{0%,60%,100%{transform:translateY(0);opacity:.5}30%{transform:translateY(-5px);opacity:1}}.s-dot{transform-box:fill-box;animation:s-dot 1.2s ease-in-out infinite}";
  const rings = Array.from({ length: 5 }, (_, i) => {
    const x = 56 + i * 60;
    return `<circle cx="${x}" cy="50" r="23" fill="none" stroke="${i < 3 ? c : C.line2}" stroke-width="3"/>
      <circle cx="${x}" cy="50" r="17" fill="${C.s2}"/>`;
  }).join("");
  const tick = (x: number, cls: string) =>
    `<path class="${cls}" d="M${x} 186 l5 5 l10 -11" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`;
  return frame(
    `${rings}
     <g class="s-b1"><rect x="30" y="96" width="230" height="56" rx="16" fill="${C.s2}" stroke="${C.line}"/>
      <text x="52" y="132" class="vt">${say("Созвон в 9:00?", "Call at 9:00?")}</text></g>
     <g class="s-b2"><rect x="270" y="158" width="300" height="56" rx="16" fill="${c}"/>
      <text x="292" y="194" class="vt" style="fill:#fff">${say("Да, кидай ссылку", "Yes, send the link")}</text>
      ${tick(520, "s-t1")}${tick(530, "s-t2")}</g>
     <text class="s-read vm" x="570" y="252" text-anchor="end">${say("прочитано", "read")}</text>
     <rect x="30" y="230" width="84" height="44" rx="16" fill="${C.s2}" stroke="${C.line}"/>
     <circle class="s-dot" cx="56" cy="252" r="5" fill="${C.text2}"/>
     <circle class="s-dot" cx="72" cy="252" r="5" fill="${C.text2}" style="animation-delay:.15s"/>
     <circle class="s-dot" cx="88" cy="252" r="5" fill="${C.text2}" style="animation-delay:.3s"/>`,
    style,
  );
}

function bestDevs(say: Say): string {
  const c = "#3b82f6";
  const rows: ReadonlyArray<readonly [string, number]> = [
    ["Prompting", 1],
    ["Agents", 0.72],
    ["RAG", 0.44],
  ];
  const link = "M450 96 C450 136 490 132 490 170";
  let style = "";
  rows.forEach(([, value], i) => {
    style +=
      loop(
        `b-r${i}`,
        7,
        `0%,${8 + i * 8}%{transform:scaleX(0)}${40 + i * 8}%,90%{transform:scaleX(${value})}97%,100%{transform:scaleX(0)}`,
      ) + `.b-r${i}{transform-box:fill-box;transform-origin:left}`;
  });
  const list = rows
    .map(([label, value], i) => {
      const y = 58 + i * 80;
      return `<text x="30" y="${y}" class="vt">${label}</text>
        <text x="310" y="${y}" class="vm" text-anchor="end">${Math.round(value * 100)}%</text>
        <rect x="30" y="${y + 18}" width="280" height="8" rx="4" fill="${C.text}" fill-opacity=".08"/>
        <rect class="b-r${i}" x="30" y="${y + 18}" width="280" height="8" rx="4" fill="${i === 0 ? c : C.text}" fill-opacity="${i === 0 ? 1 : 0.45}"/>`;
    })
    .join("");
  return frame(
    `${list}
     <path d="${link}" fill="none" stroke="${C.line2}" stroke-width="2"/>
     <rect x="370" y="40" width="160" height="56" rx="14" fill="${C.s2}" stroke="${C.line}"/>
     <text x="450" y="76" text-anchor="middle" class="vt" style="fill:${C.text}">BestDevs</text>
     <rect x="410" y="170" width="160" height="56" rx="14" fill="${C.s2}" stroke="${c}"/>
     <text x="490" y="206" text-anchor="middle" class="vt" style="fill:${C.text}">LearnHouse</text>
     <circle r="5" fill="${c}"><animateMotion dur="2.4s" repeatCount="indefinite" path="${link}"/></circle>
     <circle r="5" fill="${C.text}"><animateMotion dur="2.4s" repeatCount="indefinite" keyPoints="1;0" keyTimes="0;1" calcMode="linear" path="${link}"/></circle>
     <text x="570" y="268" text-anchor="end" class="vm">${say("синк прогресса", "progress sync")}</text>`,
    style,
  );
}

function carpal(say: Say): string {
  const c = "#ff3b30";
  const route = "M70 250 L70 190 L200 190 L200 120 L330 120 L330 80 L470 80 L470 64";
  const style = `@keyframes c-draw{0%{stroke-dashoffset:1}60%,92%{stroke-dashoffset:0}100%{stroke-dashoffset:1}}.c-route{stroke-dasharray:1;animation:c-draw 6s ${EASE} infinite}`;
  const streets = [
    "M0 190 H600",
    "M0 120 H600",
    "M0 80 H600",
    "M70 0 V300",
    "M200 0 V300",
    "M330 0 V300",
    "M470 0 V300",
  ]
    .map((d) => `<path d="${d}" stroke="${C.line}" stroke-width="2" fill="none"/>`)
    .join("");
  return frame(
    `${streets}
     <path d="M0 24 L600 150" stroke="${C.line}" stroke-width="10" fill="none"/>
     <path class="c-route" pathLength="1" d="${route}" fill="none" stroke="${c}" stroke-width="4" stroke-linejoin="round"/>
     <circle cx="70" cy="250" r="8" fill="#000" stroke="${c}" stroke-width="3"/>
     <path d="M470 64 m0 -30 c-11 0 -19 8 -19 18 c0 13 19 28 19 28 s19 -15 19 -28 c0 -10 -8 -18 -19 -18z" fill="${c}"/>
     <circle cx="470" cy="52" r="6" fill="#000"/>
     <circle r="9" fill="${C.text}" stroke="#000" stroke-width="4"><animateMotion dur="6s" repeatCount="indefinite" keyPoints="0;1;1;0" keyTimes="0;0.6;0.92;1" calcMode="linear" path="${route}"/></circle>
     <rect x="300" y="200" width="270" height="76" rx="14" fill="${C.s2}" stroke="${C.line}"/>
     <text x="320" y="230" class="vm">${say("Бишкек → Иссык-Куль", "Bishkek → Issyk-Kul")}</text>
     <text x="320" y="260" class="vt" style="fill:${C.text}">${say("3 дня, с водителем", "3 days, with driver")}</text>`,
    style,
  );
}

function younee(say: Say): string {
  const c = "#f0245a";
  const N = 13;
  let seed = 7;
  const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const inCorner = (r: number, k: number) => (r < 7 && k < 7) || (r < 7 && k >= N - 7) || (r >= N - 7 && k < 7);
  const ring = (a: number, b: number) => {
    const m = Math.max(Math.abs(a - 3), Math.abs(b - 3));
    return m === 3 || m <= 1;
  };
  const finder = (r: number, k: number) =>
    r < 7 && k < 7 ? ring(r, k) : r < 7 ? ring(r, k - (N - 7)) : ring(r - (N - 7), k);
  const s = 11;
  let cells = "";
  for (let r = 0; r < N; r++) {
    for (let k = 0; k < N; k++) {
      const fixed = inCorner(r, k);
      if (!(fixed ? finder(r, k) : rnd() > 0.5)) continue;
      const delay = fixed ? 0 : Math.round(rnd() * 30) / 10;
      cells += `<rect class="y-q" style="animation-delay:${delay}s" x="${74 + k * s}" y="${79 + r * s}" width="${s + 0.3}" height="${s + 0.3}"/>`;
    }
  }
  const style =
    "@keyframes y-q{0%,5%{opacity:0}20%,88%{opacity:1}96%,100%{opacity:0}}.y-q{animation:y-q 6s steps(1) infinite}";
  const ticket = "M40 50 h520 v80 a20 20 0 0 0 0 40 v80 h-520 v-80 a20 20 0 0 0 0 -40 z";
  return frame(
    `<path d="${ticket}" fill="${C.s2}" stroke="${C.line2}"/>
     <rect x="62" y="67" width="167" height="167" rx="12" fill="#fff"/>
     <g fill="${C.ink}" shape-rendering="crispEdges">${cells}</g>
     <line x1="262" x2="262" y1="66" y2="234" stroke="${C.line2}" stroke-dasharray="4 6"/>
     <text x="292" y="100" class="vm">${say("12 июня", "June 12")}</text>
     <text x="292" y="146" class="vb">19:00</text>
     <text x="292" y="182" class="vt">${say("Ряд 4, место 12", "Row 4, seat 12")}</text>
     <rect x="292" y="198" width="172" height="34" rx="9" fill="${c}"/>
     <text x="378" y="221" text-anchor="middle" class="vm" style="fill:#fff">${say("Билет активен", "Ticket active")}</text>`,
    style,
  );
}

const SCENES: Record<Exclude<SceneId, "mervey">, (say: Say) => string> = {
  p2p,
  send,
  bd: bestDevs,
  carpal,
  younee,
};

export function renderScene(id: SceneId, locale: Locale): string | null {
  if (id === "mervey") return null;
  const say: Say = (ru, en) => (locale === "ru" ? ru : en);
  return SCENES[id](say);
}
