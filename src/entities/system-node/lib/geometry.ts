import { COLUMNS, NODE_HEIGHT, NODES, type NodeId, type SystemNode } from "../model/graph";

export interface Box {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

const byId = new Map<NodeId, SystemNode>(NODES.map((n) => [n.id, n]));

export function nodeById(id: NodeId): SystemNode {
  const node = byId.get(id);
  if (!node) throw new Error(`system-node: unknown node "${id}"`);
  return node;
}

export function nodeBox(node: SystemNode): Box {
  const column = COLUMNS[node.col];
  if (!column) throw new Error(`system-node: no column ${node.col}`);
  return { x: column.x, y: node.y, w: column.w, h: node.h ?? NODE_HEIGHT };
}

export function edgePath(from: NodeId, to: NodeId): string {
  const a = nodeById(from);
  const b = nodeById(to);
  const A = nodeBox(a);
  const B = nodeBox(b);
  let y1 = A.y + A.h / 2;
  let y2 = B.y + B.h / 2;
  if (b.h) y2 = y1;
  if (a.h) y1 = y2;
  const x1 = A.x + A.w;
  const x2 = B.x;
  const mx = (x1 + x2) / 2;
  return `M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}`;
}
