import {
  initCursor,
  initMagnetic,
  initMarquee,
  initParallax,
  initOdometer,
  initReveal,
  initPreloader,
  initScramble,
  initWordRoll,
} from "@shared/lib";

document.documentElement.dataset["ready"] = "true";
initMagnetic();
initMarquee();
initCursor();
initParallax();
initPreloader().then(() => {
  initReveal();
  initScramble();
  initOdometer();
  initWordRoll();
});
