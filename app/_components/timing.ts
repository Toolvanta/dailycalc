"use client";

import { useEffect, useState } from "react";

/**
 * Wall-aligned high resolution clock: performance.now() offset by the page's time origin.
 * It survives a reload (unlike bare performance.now()) and never drifts like a tick counter.
 */
export const clock = (): number =>
  typeof performance !== "undefined" ? performance.timeOrigin + performance.now() : Date.now();

/**
 * Re-renders on every animation frame while `active` and the tab is visible.
 * Hidden tabs pause the loop; on visibilitychange the next frame shows the true time.
 */
export function useFrameNow(active: boolean, everyMs = 0): number {
  const [now, setNow] = useState(0);
  useEffect(() => {
    // Initial read happens after mount so server and client markup match.
    let raf = 0;
    let last = 0;
    const tick = () => {
      const t = clock();
      if (!everyMs || t - last >= everyMs) {
        last = t;
        setNow(t);
      }
      if (active && document.visibilityState === "visible") raf = requestAnimationFrame(tick);
    };
    const onVis = () => {
      cancelAnimationFrame(raf);
      tick();
    };
    tick();
    document.addEventListener("visibilitychange", onVis);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [active, everyMs]);
  return now;
}

/** Short sine tone made with the Web Audio API (no audio file). */
export function beep(times = 1, freq = 880): void {
  try {
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    for (let i = 0; i < times; i++) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t0 = ctx.currentTime + i * 0.3;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(0.25, t0 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.22);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.25);
    }
    setTimeout(() => void ctx.close(), times * 300 + 400);
  } catch {
    /* audio blocked: the visual state still changes */
  }
}

type WakeLockSentinelLike = { release: () => Promise<void> };

/** Keeps the screen on while `on` is true, where the Screen Wake Lock API exists. Returns support. */
export function useWakeLock(on: boolean): boolean {
  const supported = typeof navigator !== "undefined" && "wakeLock" in navigator;
  useEffect(() => {
    if (!on || !supported) return;
    let lock: WakeLockSentinelLike | null = null;
    let cancelled = false;
    const request = async () => {
      try {
        const wl = (navigator as unknown as { wakeLock: { request: (t: "screen") => Promise<WakeLockSentinelLike> } }).wakeLock;
        const l = await wl.request("screen");
        if (cancelled) void l.release();
        else lock = l;
      } catch {
        /* denied or battery saver: ignore */
      }
    };
    void request();
    // The browser drops the lock when the tab is hidden; ask again on return.
    const onVis = () => {
      if (document.visibilityState === "visible") void request();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVis);
      void lock?.release();
    };
  }, [on, supported]);
  return supported;
}
