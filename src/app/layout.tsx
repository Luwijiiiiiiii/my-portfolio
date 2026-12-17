import type { Metadata, Viewport } from "next";
import { Jersey_10, Jersey_20 } from "next/font/google";
import "./globals.css";

const display = Jersey_10({
  variable: "--font-display",
  weight: "400",
  subsets: ["latin"],
});

const body = Jersey_20({
  weight: "400",
  variable: "--font-body",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Luigi Ancheta | Full-Stack & Mobile Developer",
  description:
    "The playable portfolio of Luigi Ancheta, a full-stack and mobile developer in Baguio, Philippines. Walk the street, enter a building, see the work.",
};

export const viewport: Viewport = {
  themeColor: "#1b3049",
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
