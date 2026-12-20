import { clamp, onScrollFrame, prefersReducedMotion } from "@shared/lib";
import type { Scene } from "./scenes";

const LAPTOP_W = 1900;
const LAPTOP_W_NARROW = 1340;
const LID_W = 1280;
const STEPS_H = 88;
const LAPTOP_H = 1180;
const CLOSED = { tilt: -64, lid: -89, k: 0.9, lift: -460 };
const OPEN = { tilt: -14, lid: 6, k: 1, lift: 0 };
const TERM_LINES = 5;
const TYPE_MS = 12;
const TYPE_JITTER = 28;
const SLIP_CHANCE = 0.2;
const ZOOM = { k: 1.34, tilt: -5, rise: 150 };
const KEY_NAMES: Record<string, string> = {
  Enter: "\n",
  Tab: "\t",
  Backspace: "delete",
  Shift: "shift",
  Control: "ctrl",
  Alt: "opt",
  Meta: "cmd",
  CapsLock: "caps",
  Escape: "esc",
  ArrowLeft: "left",
  ArrowRight: "right",
  ArrowDown: "down",
};
const GUEST_IDLE_MS = 2400;
const PHONE_MQ = "(max-width: 820px) and (orientation: portrait)";
const SHIFTED: Record<string, string> = {
  "!": "1",
  "@": "2",
  "#": "3",
  $: "4",
  "%": "5",
  "^": "6",
  "&": "7",
  "*": "8",
  "(": "9",
  ")": "0",
  _: "-",
  "+": "=",
  "{": "[",
  "}": "]",
  "|": "\\",
  ":": ";",
  '"': "'",
  "<": ",",
  ">": ".",
  "?": "/",
  "~": "`",
};

const ease = (t: number) => 1 - (1 - t) ** 3;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, text?: string): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text) node.textContent = text;
  return node;
}

export function initWorkbench(root: HTMLElement): void {
  const stage = root.querySelector<HTMLElement>("[data-stage]");
  const code = root.querySelector<HTMLElement>("[data-code]");
  const term = root.querySelector<HTMLElement>("[data-term]");
  const data = root.querySelector<HTMLScriptElement>("[data-scenes]");
  if (!stage || !code || !term || !data) return;

  const scenes = JSON.parse(data.textContent ?? "[]") as Scene[];
  const files = [...root.querySelectorAll<HTMLElement>("[data-file]")];
  const field = (name: string) => root.querySelector<HTMLElement>(`[data-${name}]`);
  const title = field("title");
  const tab = field("tab");
  const pos = field("pos");
  const lang = field("lang");

  let fit = 1;
  const measure = () => {
    const width = stage.clientWidth < stage.clientHeight ? LAPTOP_W_NARROW : LAPTOP_W;
    fit = Math.min((stage.clientWidth * 0.94) / width, ((stage.clientHeight - STEPS_H) * 0.9) / LAPTOP_H);
  };

  const pose = (open: number, zoom: number, yaw: number) => {
    const t = ease(open);
    const z = ease(zoom);
    const k = fit * lerp(lerp(CLOSED.k, OPEN.k, t), Math.min(ZOOM.k, (stage.clientWidth * 0.98) / (LID_W * fit)), z);
    root.style.setProperty("--k", k.toFixed(4));
    root.style.setProperty("--tilt", `${lerp(lerp(CLOSED.tilt, OPEN.tilt, t), ZOOM.tilt, z).toFixed(2)}deg`);
    root.style.setProperty("--lid", `${lerp(CLOSED.lid, OPEN.lid, clamp(t * 1.15, 0, 1)).toFixed(2)}deg`);
    root.style.setProperty("--lift", `${(lerp(CLOSED.lift, OPEN.lift, t) * fit + ZOOM.rise * k * z).toFixed(1)}px`);
    root.style.setProperty("--yaw", `${yaw.toFixed(2)}deg`);
    root.style.setProperty("--o", t.toFixed(4));
  };

  const phoneMq = matchMedia(PHONE_MQ);
  const editor = root.querySelector<HTMLElement>("[data-editor]");
  const laptopScreen = editor?.parentElement;
  const phoneScreen = root.querySelector<HTMLElement>("[data-phone-screen]");
  const place = () => {
    const target = phoneMq.matches ? phoneScreen : laptopScreen;
    if (editor && target && editor.parentElement !== target) target.prepend(editor);
  };
  place();
  phoneMq.addEventListener("change", place);

  if (prefersReducedMotion()) {
    const update = () => {
      measure();
      pose(1, 0, 0);
    };
    root.classList.add("is-on");
    update();
    addEventListener("resize", update, { passive: true });
    return;
  }

  root.classList.add("is-live");

  let open = 0;
  let zoom = 0;
  let yaw = 0;
  let yawTarget = 0;
  let inView = false;
  let running = false;
  let wake: (() => void) | null = null;
  let guestActive = false;

  const setRunning = () => {
    running = inView && root.classList.contains("is-on") && !guestActive;
    if (running && wake) {
      const resume = wake;
      wake = null;
      resume();
    }
  };

  const tick = async (ms: number) => {
    await sleep(ms);
    while (!running) await new Promise<void>((resolve) => (wake = resolve));
  };

  let range = 1;
  let top = 0;
  onScrollFrame({
    read: () => {
      measure();
      const rect = root.getBoundingClientRect();
      range = Math.max(1, root.offsetHeight - stage.offsetHeight);
      top = rect.top;
    },
    write: () => {
      const lead = innerHeight * 0.15;
      const progress = clamp((lead - top) / (range + lead), 0, 1);
      open = clamp(progress / 0.5, 0, 1);
      zoom = clamp((progress - 0.58) / 0.36, 0, 1);
      pose(open, zoom, yaw);
      const on = open > 0.92;
      if (on !== root.classList.contains("is-on")) {
        root.classList.toggle("is-on", on);
        setRunning();
      }
    },
  });

  new IntersectionObserver((entries) => {
    inView = Boolean(entries.at(-1)?.isIntersecting);
    setRunning();
  }).observe(stage);

  if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
    let frame = 0;
    const follow = () => {
      yaw += (yawTarget - yaw) * 0.08;
      pose(open, zoom, yaw);
      frame = Math.abs(yawTarget - yaw) > 0.01 ? requestAnimationFrame(follow) : 0;
    };
    stage.addEventListener("pointermove", (event) => {
      const box = stage.getBoundingClientRect();
      yawTarget = ((event.clientX - box.left) / box.width - 0.5) * 8 * ease(open);
      if (!frame) frame = requestAnimationFrame(follow);
    });
    stage.addEventListener("pointerleave", () => {
      yawTarget = 0;
      if (!frame) frame = requestAnimationFrame(follow);
    });
  }

  const keys = new Map<string, HTMLElement>();
  for (const key of root.querySelectorAll<HTMLElement>("[data-key]")) {
    const name = key.dataset["key"];
    if (name !== undefined && !keys.has(name)) keys.set(name, key);
  }
  const press = (ch: string) => {
    const lower = ch.toLowerCase();
    const base = SHIFTED[ch] ?? lower;
    const hit = [keys.get(base)];
    if (ch in SHIFTED || ch !== lower) hit.push(keys.get("shift"));
    for (const key of hit) {
      if (!key) continue;
      key.classList.add("is-down");
      setTimeout(() => key.classList.remove("is-down"), 90);
    }
  };

  const steps = [...root.querySelectorAll<HTMLElement>("[data-step]")];
  const laptopLives = [...root.querySelectorAll<HTMLElement>("[data-live]")];
  const phoneLives = [...root.querySelectorAll<HTMLElement>("[data-plive]")];
  const liveAt = (index: number) => (phoneMq.matches ? phoneLives : laptopLives)[index];
  const revealCaret = () => {
    code.scrollTop = code.scrollHeight;
  };
  const setStep = (index: number, fraction: number) => {
    steps.forEach((step, i) => {
      step.classList.toggle("is-cur", i === index);
      step.classList.toggle("is-done", i < index);
      step.style.setProperty("--p", String(i < index ? 1 : i === index ? clamp(fraction, 0, 1) : 0));
    });
  };

  const suggest = async (scene: Scene, target: string, ln: HTMLElement) => {
    const names = new Set([target]);
    for (const line of scene.lines)
      line.forEach(([kind, text], i) => {
        if (kind === "f" && line[i - 1]?.[1].endsWith(".") && names.size < 4) names.add(text);
      });
    const box = el("div", "suggest");
    for (const name of names) {
      const item = el("div", name === target ? "sug is-on" : "sug");
      item.append(el("span", "sug-ico", "m"), el("span", "", name));
      box.append(item);
    }
    box.style.left = `${caret.offsetLeft - 24}px`;
    box.style.top = `${ln.offsetTop + ln.offsetHeight + 4}px`;
    code.append(box);
    const max = code.clientWidth - box.offsetWidth - 8;
    if (box.offsetLeft > max) box.style.left = `${Math.max(8, max)}px`;
    revealCaret();
    await tick(520);
    box.remove();
  };

  const caret = el("span", "caret");
  let row = 0;
  let col = 0;
  const report = () => {
    if (pos) pos.textContent = `Ln ${row + 1}, Col ${col + 1}`;
  };

  const pushTerm = (node: HTMLElement) => {
    term.append(node);
    while (term.childElementCount > TERM_LINES) term.firstElementChild?.remove();
  };

  const typeScene = async (scene: Scene, index: number) => {
    files.forEach((file, i) => file.classList.toggle("is-on", i === index));
    if (title) title.textContent = `${scene.file} — ${scene.project}`;
    if (tab) tab.textContent = scene.file;
    if (lang) lang.textContent = scene.lang;
    code.replaceChildren();
    const total = scene.lines.flat().reduce((n, [, text]) => n + text.length, 0);
    let typed = 0;
    setStep(index, 0);

    for (const [r, line] of scene.lines.entries()) {
      row = r;
      col = 0;
      code.querySelector(".is-cur")?.classList.remove("is-cur");
      const ln = el("div", "ln is-cur");
      const src = el("span", "src");
      ln.append(el("span", "no", String(r + 1)), src);
      code.append(ln);
      src.append(caret);
      revealCaret();
      for (const [t, [kind, text]] of line.entries()) {
        const span = el("span", kind);
        src.insertBefore(span, caret);
        if (!text.trim()) {
          span.textContent = text;
          col += text.length;
          press(text.includes("\t") ? "\t" : " ");
          continue;
        }
        const put = (ch: string) => {
          span.textContent += ch;
          revealCaret();
          press(ch);
          col += 1;
          report();
        };
        const advance = (n: number) => {
          typed += n;
          setStep(index, (typed / total) * 0.8);
        };
        const after = line[t - 1]?.[1] ?? "";
        if (kind === "f" && after.endsWith(".") && text.length > 3) {
          for (const ch of text.slice(0, 2)) {
            put(ch);
            advance(1);
            await tick(TYPE_MS + Math.random() * TYPE_JITTER);
          }
          await suggest(scene, text, ln);
          span.textContent += text.slice(2);
          col += text.length - 2;
          advance(text.length - 2);
          report();
          press("\n");
          await tick(120);
          continue;
        }
        const slip =
          (kind === "f" || kind === "t") && text.length > 4 && Math.random() < SLIP_CHANCE
            ? 2 + Math.floor(Math.random() * (text.length - 3))
            : -1;
        for (const [i, ch] of [...text].entries()) {
          if (i === slip) {
            put(text[i + 1] ?? ch);
            await tick(TYPE_MS + Math.random() * TYPE_JITTER);
            put(ch);
            await tick(260);
            for (let k = 0; k < 2; k++) {
              span.textContent = (span.textContent ?? "").slice(0, -1);
              col -= 1;
              press("delete");
              report();
              await tick(90);
            }
          }
          put(ch);
          advance(1);
          await tick(TYPE_MS + Math.random() * TYPE_JITTER);
        }
      }
      report();
      press("\n");
      await tick(line.length ? 140 : 60);
    }
  };

  const runTerm = async (scene: Scene, index: number) => {
    for (const [j, [kind, text]] of scene.term.entries()) {
      setStep(index, 0.8 + (0.2 * (j + 1)) / scene.term.length);
      const line = el("p", `t-${kind}`);
      pushTerm(line);
      if (kind === "cmd") {
        line.append(caret);
        for (const ch of text) {
          line.insertBefore(document.createTextNode(ch), caret);
          press(ch);
          await tick(24 + Math.random() * 30);
        }
        caret.remove();
        press("\n");
        await tick(520);
      } else {
        line.textContent = text;
        await tick(kind === "ok" ? 900 : 620);
      }
    }
  };

  const play = async () => {
    await tick(300);
    term.replaceChildren();
    for (;;) {
      for (const [index, scene] of scenes.entries()) {
        await typeScene(scene, index);
        await tick(400);
        await runTerm(scene, index);
        await tick(500);
        const shown = liveAt(index);
        shown?.classList.add("is-in");
        await tick(3200);
        shown?.classList.remove("is-in");
        await tick(800);
      }
      term.replaceChildren();
    }
  };

  if (matchMedia("(hover: hover) and (pointer: fine)").matches) root.classList.add("has-keys");

  let guest: HTMLElement | null = null;
  let idle = 0;
  let gen = 0;
  const held = new Map<string, HTMLElement>();

  const release = async () => {
    const mine = ++gen;
    while (guest?.textContent && mine === gen) {
      guest.textContent = guest.textContent.slice(0, -1);
      press("delete");
      await sleep(35);
    }
    if (mine !== gen) return;
    guest?.remove();
    guest = null;
    guestActive = false;
    setRunning();
  };

  const hold = () => {
    gen += 1;
    guestActive = true;
    setRunning();
    clearTimeout(idle);
    idle = window.setTimeout(() => void release(), GUEST_IDLE_MS);
  };

  const keyFor = (event: KeyboardEvent): string | undefined => {
    const named = KEY_NAMES[event.key];
    if (named) return named;
    if (/^F\d{1,2}$/.test(event.key)) return event.key.toLowerCase();
    if (event.key.length === 1) return SHIFTED[event.key] ?? event.key.toLowerCase();
    return undefined;
  };

  const editable = (target: EventTarget | null) =>
    target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));

  addEventListener("keydown", (event) => {
    if (!inView || !root.classList.contains("is-on") || editable(event.target)) return;
    root.classList.add("is-touched");
    const name = keyFor(event);
    const key = name === undefined ? undefined : keys.get(name);
    if (key) {
      key.classList.add("is-down");
      held.set(event.code, key);
    }
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === "Backspace" && guest?.textContent) {
      guest.textContent = guest.textContent.slice(0, -1);
      hold();
      return;
    }
    if (event.key.length !== 1 || !caret.isConnected) return;
    if (!guest?.isConnected) {
      guest = el("span", "g");
      caret.before(guest);
    }
    guest.textContent += event.key;
    hold();
  });

  addEventListener("keyup", (event) => {
    held.get(event.code)?.classList.remove("is-down");
    held.delete(event.code);
  });

  addEventListener("blur", () => {
    for (const key of held.values()) key.classList.remove("is-down");
    held.clear();
  });

  void play();
}
