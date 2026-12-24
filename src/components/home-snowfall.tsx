"use client";

import { useReducedMotion } from "motion/react";
import type { CSSProperties } from "react";
import { useEffect, useState } from "react";
import Snowfall from "react-snowfall";

// Warm white (#EAE8E3) at 45% opacity — react-snowfall's `opacity` prop
// only applies to image snowflakes, not default circular particles.
const SNOW_COLOR = "rgba(234, 232, 227, 0.45)";
const SNOW_RADIUS: [number, number] = [0.6, 1.9];
const SNOW_SPEED: [number, number] = [0.4, 0.9];
const SNOW_WIND: [number, number] = [-0.2, 0.3];
const SNOW_STYLE: CSSProperties = {
  position: "fixed",
  inset: 0,
  width: "100%",
  height: "100%",
  pointerEvents: "none",
  background: "transparent",
  zIndex: 1,
};

export function HomeSnowfall() {
  const shouldReduceMotion = useReducedMotion();
  const [snowflakeCount, setSnowflakeCount] = useState<number | null>(null);

  useEffect(() => {
    const conn = (
      navigator as Navigator & { connection?: { saveData?: boolean } }
    ).connection;
    if (conn?.saveData) {
      setSnowflakeCount(0);
      return;
    }

    const mediaQuery = window.matchMedia("(max-width: 639px)");
    const lowCores =
      typeof navigator.hardwareConcurrency === "number" &&
      navigator.hardwareConcurrency <= 4;

    const update = () => {
      if (mediaQuery.matches) {
        setSnowflakeCount(lowCores ? 14 : 28);
      } else {
        setSnowflakeCount(lowCores ? 40 : 65);
      }
    };

    update();
    mediaQuery.addEventListener("change", update);
    return () => mediaQuery.removeEventListener("change", update);
  }, []);

  if (shouldReduceMotion || !snowflakeCount) {
    return null;
  }

  return (
    <Snowfall
      color={SNOW_COLOR}
      snowflakeCount={snowflakeCount}
      radius={SNOW_RADIUS}
      speed={SNOW_SPEED}
      wind={SNOW_WIND}
      changeFrequency={180}
      style={SNOW_STYLE}
    />
  );
}
