import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FLASH • Society-Gate 8-Min Kirana & Fresh Delivery",
  description:
    "Hyperlocal Society-Gate Cluster MVP: Trusted neighborhood shops + Store Helper & Shared E-Cycle Runner dispatch at MRP with zero junk fees.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased selection:bg-emerald-200 selection:text-emerald-950">
        {children}
      </body>
    </html>
  );
}
