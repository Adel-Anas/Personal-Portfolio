"use client";

import { useRef, useState } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { experienceStore, sceneStatus } from "@/lib/store";
import Logo from "@/components/ui/Logo";

/** Length of the 000 → 100 count, in seconds (see `.pre-count` in globals.css). */
const COUNT = 1.5;

/**
 * Short cinematic opening: the mark fades in over a counter, then the curtain
 * lifts and hands over to the particle intro. Kept under two seconds.
 *
 * The opening itself is CSS (globals.css, "Preloader opening"), so it starts at
 * first paint. Once the page is interactive, GSAP plays the hand-off as soon as
 * the count has reached 100 and the particle scene is prepared — never later
 * than COUNT seconds after hydration, which is when it used to start.
 */
export default function Preloader() {
  const root = useRef(null);
  const counter = useRef(null);
  const [done, setDone] = useState(false);

  useGSAP(
    () => {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.history.scrollRestoration = "manual";
      window.scrollTo(0, 0);

      const finish = () => {
        experienceStore.set({ ready: true });
        ScrollTrigger.refresh();
      };

      if (reduced) {
        gsap.to(root.current, { autoAlpha: 0, duration: 0.3, onStart: finish, onComplete: () => setDone(true) });
        return;
      }

      const handOff = gsap.timeline({ paused: true });
      handOff
        .to("[data-pre-content]", { autoAlpha: 0, y: -12, duration: 0.6, ease: "power2.in" })
        .add(finish, "<0.2")
        .to(root.current, { yPercent: -100, duration: 1.2, ease: "expo.inOut" }, "<")
        .add(() => setDone(true));

      // How far the CSS count already got while the JavaScript was loading.
      const count = counter.current?.getAnimations?.()[0];
      const elapsed = count ? Number(count.currentTime) / 1000 || 0 : 0;

      let counted = false;
      let prepared = sceneStatus.get().prepared;
      let late = false;
      const tryStart = () => {
        if (counted && (prepared || late) && handOff.paused()) handOff.play();
      };
      gsap.delayedCall(Math.max(0, COUNT - elapsed), () => {
        counted = true;
        tryStart();
      });
      gsap.delayedCall(COUNT, () => {
        late = true;
        tryStart();
      });
      return sceneStatus.subscribe((s) => {
        prepared = s.prepared;
        tryStart();
      });
    },
    { scope: root }
  );

  if (done) return null;

  return (
    <div ref={root} className="fixed inset-0 z-[100] flex items-center justify-center bg-ink" aria-hidden="true">
      <div data-pre-content className="relative flex w-full flex-col items-center px-gutter">
        <Logo className="pre-logo h-14 w-auto text-paper" data-pre-logo />
        <span data-pre-line className="pre-line mt-10 block h-px w-40 origin-left bg-line-strong" />
        <div className="mt-5 flex w-40 justify-between">
          <span data-pre-meta className="pre-meta label-tech text-[0.625rem]">Aether</span>
          <span data-pre-meta className="pre-meta label-tech text-[0.625rem] text-paper">
            <span ref={counter} className="pre-count" />
          </span>
        </div>
      </div>
    </div>
  );
}
