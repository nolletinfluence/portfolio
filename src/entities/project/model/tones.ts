import type { ProjectId } from "./types";

export interface Tone {
  readonly bg: string;
  readonly ink: string;
}

export const PROJECT_TONES: Record<ProjectId, Tone> = {
  p2p: { bg: "#ffd23f", ink: "#0a0a0a" },
  send: { bg: "#2f55d4", ink: "#ffffff" },
  mervey: { bg: "#ff4d1f", ink: "#0a0a0a" },
  bd: { bg: "#dfe4ec", ink: "#0d1b33" },
  carpal: { bg: "#a80f1c", ink: "#ffffff" },
  younee: { bg: "#ffb3c1", ink: "#3d0714" },
};
