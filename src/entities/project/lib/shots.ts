import type { ImageMetadata } from "astro";
import bdScroll from "../assets/bd-scroll.webp";
import bdDesktop from "../assets/bd-desktop.webp";
import bdDesktopEn from "../assets/bd-desktop-en.webp";
import bdMobile from "../assets/bd-mobile.webp";
import carpalScroll from "../assets/carpal-scroll.webp";
import carpalScrollEn from "../assets/carpal-scroll-en.webp";
import carpalDesktop from "../assets/carpal-desktop.webp";
import carpalDesktopEn from "../assets/carpal-desktop-en.webp";
import carpalMobile from "../assets/carpal-mobile.webp";
import carpalMobileEn from "../assets/carpal-mobile-en.webp";
import merveyScroll from "../assets/mervey-scroll.webp";
import merveyScrollEn from "../assets/mervey-scroll-en.webp";
import merveyDesktop from "../assets/mervey-desktop.webp";
import merveyDesktopEn from "../assets/mervey-desktop-en.webp";
import merveyMobile from "../assets/mervey-mobile.webp";
import merveyMobileEn from "../assets/mervey-mobile-en.webp";
import p2pDesktop from "../assets/p2p-desktop.webp";
import p2pMobile from "../assets/p2p-mobile.webp";
import sendDesktop from "../assets/send-desktop.webp";
import sendDesktopEn from "../assets/send-desktop-en.webp";
import sendMobile from "../assets/send-mobile.webp";
import youneeDesktop from "../assets/younee-desktop.webp";
import youneeDesktopEn from "../assets/younee-desktop-en.webp";
import youneeMobile from "../assets/younee-mobile.webp";
import type { Locale } from "@shared/i18n";
import type { ProjectId } from "../model/types";

export interface ProjectShots {
  readonly desktop: ImageMetadata;
  readonly mobile: ImageMetadata;
  readonly scroll?: ImageMetadata;
}

const SHOTS: Record<ProjectId, ProjectShots> = {
  p2p: { desktop: p2pDesktop, mobile: p2pMobile },
  send: { desktop: sendDesktop, mobile: sendMobile },
  mervey: { desktop: merveyDesktop, mobile: merveyMobile, scroll: merveyScroll },
  bd: { desktop: bdDesktop, mobile: bdMobile, scroll: bdScroll },
  carpal: { desktop: carpalDesktop, mobile: carpalMobile, scroll: carpalScroll },
  younee: { desktop: youneeDesktop, mobile: youneeMobile },
};

const ENGLISH: Partial<Record<ProjectId, Partial<ProjectShots>>> = {
  send: { desktop: sendDesktopEn },
  mervey: { desktop: merveyDesktopEn, mobile: merveyMobileEn, scroll: merveyScrollEn },
  bd: { desktop: bdDesktopEn },
  carpal: { desktop: carpalDesktopEn, mobile: carpalMobileEn, scroll: carpalScrollEn },
  younee: { desktop: youneeDesktopEn },
};

export function shotsOf(id: ProjectId, locale: Locale): ProjectShots {
  return locale === "en" ? { ...SHOTS[id], ...ENGLISH[id] } : SHOTS[id];
}
