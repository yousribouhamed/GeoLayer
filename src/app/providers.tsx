"use client";

import type { ReactNode } from "react";
import { Theme } from "@astryxdesign/core/theme";
import { geoTheme } from "./theme";

/**
 * Client boundary that applies the Astryx theme to the whole app. The editor
 * is a dark-mode creative tool, so mode is fixed to "dark" for M0.
 */
export function Providers({ children }: { children: ReactNode }) {
  return (
    <Theme theme={geoTheme} mode="dark">
      {children}
    </Theme>
  );
}
