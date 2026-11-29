"use client";

import { type ReactNode, useEffect, useState } from "react";
import { cn } from "@/utils/cn";

type TextRevealProps = {
  as?: "div" | "header" | "section";
  className?: string;
  children: ReactNode;
};

export function TextReveal({
  as: Tag = "div",
  className,
  children,
}: TextRevealProps) {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    let innerFrame = 0;
    const outerFrame = window.requestAnimationFrame(() => {
      innerFrame = window.requestAnimationFrame(() => {
        setShown(true);
      });
    });

    return () => {
      window.cancelAnimationFrame(outerFrame);
      if (innerFrame) {
        window.cancelAnimationFrame(innerFrame);
      }
    };
  }, []);

  return (
    <Tag className={cn("t-stagger", shown && "is-shown", className)}>
      {children}
    </Tag>
  );
}
