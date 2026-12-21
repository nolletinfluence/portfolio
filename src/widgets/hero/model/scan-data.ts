export type ScanKind = "body" | "face" | "part";

export interface ScanBox {
  readonly label: string;
  readonly kind: ScanKind;
  readonly conf: number;
  readonly box: readonly [number, number, number, number];
}

export const SCAN_SIZE = 900;

export const SCAN_BOXES: readonly ScanBox[] = [
  { label: "person", kind: "body", conf: 0.74, box: [0.1643, 0.2048, 0.692, 0.7891] },
  { label: "face", kind: "face", conf: 1.0, box: [0.3495, 0.3198, 0.2926, 0.2926] },
  { label: "eye.l", kind: "part", conf: 0.92, box: [0.4156, 0.3939, 0.0482, 0.0122] },
  { label: "eye.r", kind: "part", conf: 0.92, box: [0.5287, 0.3923, 0.0491, 0.0123] },
  { label: "brow.l", kind: "part", conf: 0.92, box: [0.3876, 0.3627, 0.0823, 0.0286] },
  { label: "brow.r", kind: "part", conf: 0.92, box: [0.521, 0.3609, 0.0862, 0.0284] },
  { label: "nose", kind: "part", conf: 0.92, box: [0.4676, 0.4152, 0.0542, 0.0651] },
  { label: "lips", kind: "part", conf: 0.92, box: [0.4561, 0.5085, 0.0791, 0.0218] },
  { label: "jaw", kind: "part", conf: 0.92, box: [0.372, 0.4054, 0.2538, 0.1963] },
];
