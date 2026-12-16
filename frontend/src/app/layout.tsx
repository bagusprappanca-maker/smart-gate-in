import type {
  Metadata,
  Viewport,
} from "next";

import { PwaRegister } from "@/components/pwa/pwa-register";

import { ConnectionStatus } from "@/components/pwa/connection-status";

import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Smart Gate-In",
    template: "%s | Smart Gate-In",
  },

  description:
    "Smart Gate-In container entry management system",

  applicationName: "Smart Gate-In",

  manifest: "/manifest.webmanifest",

  icons: {
    icon: [
      {
        url: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        url: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],

    apple: "/icons/icon-192.png",
  },

  appleWebApp: {
    capable: true,
    title: "Smart Gate-In",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#155DFC",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}

        <PwaRegister />

        <ConnectionStatus />
      </body>
    </html>
  );
}