import type { ProjectId } from "@entities/project";

export type TermKind = "cmd" | "out" | "ok";

export interface Live {
  readonly product: ProjectId;
  readonly device: "desktop" | "mobile";
  readonly url: string;
}

export interface Scene {
  readonly project: string;
  readonly lang: string;
  readonly term: readonly (readonly [TermKind, string])[];
  readonly live: Live;
}

export const SCENES: readonly Scene[] = [
  {
    project: "chat-service",
    lang: "Go",
    term: [
      ["cmd", "go test ./internal/outbox/..."],
      ["ok", "ok   chat-service/internal/outbox   0.84s"],
      ["cmd", "git push origin main"],
      ["ok", "deploy   chat-service   prod   200 OK"],
    ],
    live: { product: "p2p", device: "desktop", url: "p2pchat.io" },
  },
  {
    project: "send-app",
    lang: "Dart",
    term: [
      ["cmd", "flutter test"],
      ["ok", "00:06 +42: All tests passed!"],
      ["cmd", "flutter build ipa --release"],
      ["ok", "uploaded to App Store Connect"],
    ],
    live: { product: "send", device: "mobile", url: "Send" },
  },
  {
    project: "mervey-site",
    lang: "TypeScript JSX",
    term: [
      ["cmd", "git push origin main"],
      ["out", "build    passed   41s"],
      ["ok", "deploy   mervey.io   200 OK"],
    ],
    live: { product: "mervey", device: "desktop", url: "mervey.io" },
  },
];
