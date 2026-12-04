"use client";

import { useEffect, useState } from "react";

type Step = { id: string; label: string };

/**
 * A bar for a list of steps, meant to sit in a `Pinned` so it stays under the site header while
 * the steps scroll by: the step being read is highlighted, the ones above it are marked done, and
 * each entry jumps to its step. It is plain links without JavaScript; the highlight is the only
 * part that needs the script.
 */
export function StepProgress({ steps, label }: { steps: Step[]; label: string }) {
  // -1 until the first step reaches the reading line.
  const [active, setActive] = useState(-1);

  useEffect(() => {
    let frame = 0;
    let settleUntil = 0;

    const measure = () => {
      // A step counts as "being read" once its jump target, which sits a little above the step,
      // passes a line a third of the way down the window.
      const line = window.innerHeight * 0.33;
      let current = -1;

      steps.forEach((step, index) => {
        const element = document.getElementById(step.id);
        if (element && element.getBoundingClientRect().top <= line) current = index;
      });

      setActive(current);
      // On a desktop the page is smooth-scrolled: it keeps gliding after the last scroll event,
      // so the steps are measured for a moment longer, until they have come to rest.
      frame = performance.now() < settleUntil ? requestAnimationFrame(measure) : 0;
    };

    const onScroll = () => {
      settleUntil = performance.now() + 1500;
      if (!frame) frame = requestAnimationFrame(measure);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [steps]);

  const shown = Math.max(active, 0);

  return (
    <nav
      aria-label={label}
      className="overflow-hidden rounded-[14px] border border-[rgba(11,17,22,0.1)] bg-white shadow-[0_18px_40px_-28px_rgba(7,26,43,0.55)]"
    >
      <ol className="m-0 flex list-none items-stretch gap-1 p-1.5">
        {steps.map((step, index) => {
          const current = index === active;
          const done = index < active;

          return (
            <li className={`min-w-0 ${current ? "flex-[1_1_auto]" : "min-[901px]:flex-[1_1_0]"}`} key={step.id}>
              <a
                aria-current={current ? "step" : undefined}
                className={`flex h-full items-center gap-2 rounded-[10px] px-2.5 py-2 text-[0.88rem] font-medium no-underline transition-colors duration-200 ${
                  current
                    ? "bg-[rgba(56,182,255,0.14)] text-[var(--color-ink)]"
                    : done
                      ? "text-[var(--color-ink-soft)] hover:bg-[rgba(11,17,22,0.04)]"
                      : "text-[var(--color-muted)] hover:bg-[rgba(11,17,22,0.04)]"
                }`}
                href={`#${step.id}`}
              >
                <span
                  aria-hidden="true"
                  className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-[0.72rem] font-semibold transition-colors duration-200 ${
                    current || done ? "bg-[var(--color-blue)] text-white" : "border border-[rgba(11,17,22,0.2)] text-[var(--color-muted)]"
                  }`}
                >
                  {index + 1}
                </span>
                {/* On a narrow screen only the current step keeps its name; the rest are numbers. */}
                <span className={`truncate ${current ? "" : "max-[900px]:sr-only"}`}>{step.label}</span>
              </a>
            </li>
          );
        })}
      </ol>
      <div aria-hidden="true" className="h-[3px] bg-[rgba(11,17,22,0.07)]">
        <div
          className="h-full origin-left bg-[var(--color-blue)] transition-transform duration-300 ease-out"
          style={{ transform: `scaleX(${active < 0 ? 0 : (shown + 1) / steps.length})` }}
        />
      </div>
    </nav>
  );
}
