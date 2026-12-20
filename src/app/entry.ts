import {
  initCursor,
  initMagnetic,
  initMarquee,
  initParallax,
  initOdometer,
  initReveal,
  runPreloader,
  initScramble,
  initWordRoll,
} from "@shared/lib";

document.documentElement.dataset["motion"] = "on";
initMagnetic();
initMarquee();
initCursor();
initParallax();
runPreloader().then(() => {
  initReveal();
  initScramble();
  initOdometer();
  initWordRoll();
});
