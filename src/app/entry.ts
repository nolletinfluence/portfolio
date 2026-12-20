import { initClocks, initMagnetic, initReveal, initScramble } from "@shared/lib";

document.documentElement.dataset["motion"] = "on";
initReveal();
initScramble();
initMagnetic();
initClocks();
