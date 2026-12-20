import {
  initCursor,
  initMagnetic,
  initMarquee,
  initParallax,
  initOdometer,
  initReveal,
  initScramble,
  initWordRoll,
} from "@shared/lib";

document.documentElement.dataset["motion"] = "on";
initReveal();
initScramble();
initMagnetic();
initOdometer();
initWordRoll();
initMarquee();
initCursor();
initParallax();
