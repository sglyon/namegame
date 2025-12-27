import type { Metadata } from "next";
import "./globals.css";
import { GameProvider } from "@/lib/gameContext";

export const metadata: Metadata = {
  title: "Name Game Party!",
  description: "A fun party game where teams guess names!",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased font-sans">
        <GameProvider>
          {children}
        </GameProvider>
      </body>
    </html>
  );
}
