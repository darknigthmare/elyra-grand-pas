import type { Metadata, Viewport } from "next";
import "@fontsource-variable/lora";
import "@fontsource-variable/nunito-sans";
import "@fontsource/cinzel/latin-700.css";
import "./globals.css";
import "./v2.css";

export const metadata: Metadata = {
  title: "Élyra — Chroniques du Grand Pas",
  description:
    "Une aventure de marche pixel-art à travers sept univers vivants.",
  applicationName: "Élyra",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
    apple: "/icon-192.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#08111f",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body>
        {children}
      </body>
    </html>
  );
}
