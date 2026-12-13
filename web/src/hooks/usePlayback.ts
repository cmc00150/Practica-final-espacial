import { useEffect } from "react";

/** Advances `step` every `intervalMs` while `playing` is true. */
export function usePlayback(playing: boolean, step: () => void, intervalMs: number) {
  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(step, intervalMs);
    return () => window.clearInterval(timer);
  }, [playing, step, intervalMs]);
}
