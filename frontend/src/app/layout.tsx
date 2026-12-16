import type { Metadata } from "next";

import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Smart Gate-In",
    template: "%s | Smart Gate-In",
  },

  description:
    "Smart Gate-In container entry management system",

  applicationName: "Smart Gate-In",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}