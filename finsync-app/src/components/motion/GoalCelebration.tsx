"use client";

import { useEffect, useRef } from "react";

/** Pops out when a savings goal is filled. */
export function GoalCelebration({ title, onClose }: { title: string | null; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (title && !dialog.current?.open) dialog.current?.showModal();
    if (!title) dialog.current?.close();
  }, [title]);

  return (
    <dialog ref={dialog} aria-labelledby="goal-celebration-title" className="ui-celebration" onClose={onClose}>
      <div className="p-7">
        <p className="text-xs font-semibold tracking-widest text-emerald-600 uppercase">Goal reached</p>
        <h2 id="goal-celebration-title" className="mt-2 text-3xl font-bold tracking-tight">{title}</h2>
      </div>
      {title && (
        <div aria-hidden className="ui-belt-pop relative h-14 bg-emerald-600">
          {[0, 1, 2].map((i) => (
            <span key={i} className="ui-stripe-in absolute inset-y-0 w-2 bg-amber-300" style={{ right: `${2 + i}rem`, animationDelay: `${300 + i * 140}ms` }} />
          ))}
        </div>
      )}
      <div className="p-7 pt-5">
        <p className="text-sm">You saved the full amount. Congratulations!</p>
        <button type="button" onClick={onClose} className="ui-btn ui-btn-primary mt-5 px-5 py-2.5 text-sm">Continue</button>
      </div>
    </dialog>
  );
}
