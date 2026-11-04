"use client";
import React from "react";
import { cn } from "@/lib/utils";

// Aceternity's 3D pin, adapted for the catalog shelf:
// - It wraps what it's given at that thing's own size, instead of floating a card in a fixed 24 × 20 rem box.
// - It has no links of its own. The original puts an <a> inside an <a>, and its plain href reloads the whole app, which
//   would lose the cover growing into its catalog's page. The caller wraps it in its own link.
// - Its colours come from the theme instead of black, sky and cyan.
// - The tilt is CSS (.pin in index.css) instead of mouse events, so a touch screen can't get stuck tilted, keyboard focus
//   raises it too, and the rings only animate while they show. `active` raises it where there's no pointer to hover.

export const PinContainer = ({
  children,
  title,
  active,
  className,
}: {
  children: React.ReactNode;
  title?: string;
  active?: boolean;
  className?: string;
}) => {
  return (
    <div className={cn("pin relative", className)} data-active={active || undefined}>
      <div className="pin-card">{children}</div>
      <PinPerspective title={title} />
    </div>
  );
};

export const PinPerspective = ({ title }: { title?: string }) => {
  return (
    <div className="pin-perspective" aria-hidden>
      <div className="pin-rings">
        <span className="pin-ring" />
        <span className="pin-ring [animation-delay:2s]" />
        <span className="pin-ring [animation-delay:4s]" />
      </div>
      <span className="pin-beam blur-[2px]" />
      <span className="pin-beam" />
      <span className="pin-dot pin-dot-glow" />
      <span className="pin-dot" />
      {title && <span className="pin-label">{title}</span>}
    </div>
  );
};
