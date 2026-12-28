'use client';

import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

interface Props {
  text: string;
  /** What the tooltip hangs from. Omit it for the standard "i" icon. */
  children?: React.ReactNode;
  className?: string;
}

const EDGE = 8; // Minimum distance to the viewport edge
const GAP = 10; // Distance between trigger and bubble

/**
 * The site's one tooltip.
 *
 * The trigger is a real button, so the text is reachable by keyboard and by
 * touch as well as on hover. The bubble is portalled to <body> because most
 * triggers sit inside `overflow-hidden` or `overflow-x-auto` containers that
 * would clip it.
 */
export default function Tooltip({ text, children, className = '' }: Props) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const bubbleRef = useRef<HTMLDivElement>(null);
  const arrowRef = useRef<HTMLSpanElement>(null);

  // Position after render, once the bubble's real size is known, and keep it
  // inside the viewport: near a phone's edge a centred bubble would be cut off.
  useLayoutEffect(() => {
    const trigger = triggerRef.current;
    const bubble = bubbleRef.current;
    const arrow = arrowRef.current;
    if (!open || !trigger || !bubble || !arrow) return;

    const r = trigger.getBoundingClientRect();
    const centre = r.left + r.width / 2;
    const maxLeft = document.documentElement.clientWidth - bubble.offsetWidth - EDGE;
    const left = Math.max(EDGE, Math.min(centre - bubble.offsetWidth / 2, maxLeft));
    const above = r.top - bubble.offsetHeight - GAP;
    const fitsAbove = above >= EDGE;

    bubble.style.left = `${left}px`;
    bubble.style.top = `${fitsAbove ? above : r.bottom + GAP}px`;
    arrow.style.left = `${centre - left}px`;
    arrow.style.display = fitsAbove ? 'block' : 'none';
  }, [open, text]);

  // Touch has no "mouse leave", and the bubble is fixed while the page scrolls.
  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    const onPointerDown = (e: PointerEvent) => {
      if (!triggerRef.current?.contains(e.target as Node)) close();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('scroll', close, true);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('scroll', close, true);
    };
  }, [open]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        // The bare icon has no text of its own, so the tooltip is its name.
        aria-label={children ? undefined : text}
        aria-describedby={children && open ? id : undefined}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onClick={() => setOpen(true)}
        className={`cursor-help [text-transform:inherit] ${className}`}
      >
        {children ?? <TooltipIcon />}
      </button>

      {open &&
        createPortal(
          <div
            ref={bubbleRef}
            id={id}
            role="tooltip"
            className="pointer-events-none fixed z-[9999] max-w-[min(280px,calc(100vw-1rem))] whitespace-pre-wrap rounded-lg bg-[var(--charcoal)] px-3 py-2 text-xs leading-relaxed text-white shadow-xl"
          >
            {text}
            <span
              ref={arrowRef}
              aria-hidden
              className="absolute top-full h-0 w-0 -translate-x-1/2 border-x-[5px] border-t-[5px] border-x-transparent border-t-[var(--charcoal)]"
            />
          </div>,
          document.body,
        )}
    </>
  );
}

/** The circled "i" used wherever a label carries an explanation. */
export function TooltipIcon() {
  return (
    <span
      aria-hidden
      className="inline-flex h-4 w-4 shrink-0 select-none items-center justify-center rounded-full border border-[var(--charcoal)]/40 text-xs font-normal normal-case leading-none text-[var(--charcoal)]/70"
    >
      i
    </span>
  );
}
