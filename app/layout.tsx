import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AIMeta",
  description: "AI-assisted reviewer workflow system for evidence synthesis."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
