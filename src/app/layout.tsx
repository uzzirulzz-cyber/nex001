import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "blockexchange.buzz — Trade. Exchange. Grow.",
  description:
    "BlockExchange.buzz is a premium digital asset exchange dashboard. Explore markets, manage your portfolio, and track performance from one powerful interface. Demo environment — no real funds.",
  keywords: [
    "blockexchange",
    "crypto exchange",
    "digital assets",
    "trading dashboard",
    "portfolio",
    "BTC",
    "ETH",
  ],
  authors: [{ name: "BlockExchange.buzz" }],
  openGraph: {
    title: "blockexchange.buzz",
    description:
      "Explore digital assets and manage your portfolio from one powerful dashboard.",
    siteName: "blockexchange.buzz",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#0B0E17",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
