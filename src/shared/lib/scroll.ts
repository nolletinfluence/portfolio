export interface FrameTask {
  read?: () => void;
  write: () => void;
}

const tasks = new Set<FrameTask>();
let queued = false;

const flush = () => {
  queued = false;
  for (const task of tasks) task.read?.();
  for (const task of tasks) task.write();
};

const schedule = () => {
  if (queued) return;
  queued = true;
  requestAnimationFrame(flush);
};

export function onScrollFrame(task: FrameTask): () => void {
  if (!tasks.size) {
    addEventListener("scroll", schedule, { passive: true });
    addEventListener("resize", schedule, { passive: true });
  }
  tasks.add(task);
  schedule();
  return schedule;
}
