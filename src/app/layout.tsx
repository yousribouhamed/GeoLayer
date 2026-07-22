import type { Metadata } from "next";
import type { ReactNode } from "react";

// Astryx reset + compiled component CSS first, then Tailwind utility scaffolding.
import "@astryxdesign/core/reset.css";
import "@astryxdesign/core/astryx.css";
import "@/styles/globals.css";

import { Providers } from "./providers";

export const metadata: Metadata = {
  title: "GeoLayers — Map Animation Editor",
  description:
    "Browser-based, frame-accurate map animation editor for travel and documentary creators.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
