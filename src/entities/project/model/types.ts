import type { Localized } from "@shared/i18n";

export type SceneId = "p2p" | "send" | "mervey" | "bd" | "carpal" | "younee";

export interface ProjectLink {
  readonly label: string;
  readonly url: string;
}

export interface Project {
  readonly id: SceneId;
  readonly name: string;
  readonly url: string;
  readonly domain: string;
  readonly roles: string;
  readonly tier: "major" | "minor";
  readonly what: Localized;
  readonly did: Localized<readonly string[]>;
  readonly tags: readonly string[];
  readonly meta?: Localized;
  readonly links?: readonly ProjectLink[];
}
