import { initMagnetic, initOdometer, initReveal, initScramble } from "@shared/lib";

document.documentElement.dataset["motion"] = "on";
initReveal();
initScramble();
initMagnetic();
initOdometer();
