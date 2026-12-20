import type { ImageMetadata } from "astro";
import bdDesktop from "../assets/bd-desktop.webp";
import bdMobile from "../assets/bd-mobile.webp";
import carpalDesktop from "../assets/carpal-desktop.webp";
import carpalMobile from "../assets/carpal-mobile.webp";
import merveyDesktop from "../assets/mervey-desktop.webp";
import merveyMobile from "../assets/mervey-mobile.webp";
import p2pDesktop from "../assets/p2p-desktop.webp";
import p2pMobile from "../assets/p2p-mobile.webp";
import sendDesktop from "../assets/send-desktop.webp";
import sendMobile from "../assets/send-mobile.webp";
import youneeDesktop from "../assets/younee-desktop.webp";
import youneeMobile from "../assets/younee-mobile.webp";
import type { ProjectId } from "../model/types";

export interface ProjectShots {
  readonly desktop: ImageMetadata;
  readonly mobile: ImageMetadata;
}

export const SHOTS: Record<ProjectId, ProjectShots> = {
  p2p: { desktop: p2pDesktop, mobile: p2pMobile },
  send: { desktop: sendDesktop, mobile: sendMobile },
  mervey: { desktop: merveyDesktop, mobile: merveyMobile },
  bd: { desktop: bdDesktop, mobile: bdMobile },
  carpal: { desktop: carpalDesktop, mobile: carpalMobile },
  younee: { desktop: youneeDesktop, mobile: youneeMobile },
};
