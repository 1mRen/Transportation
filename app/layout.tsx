import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Transportation Management System",
  description: "Admin-only TMS for managing vehicle reservations",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}


