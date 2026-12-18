import type { Metadata } from "next";
import {
  Great_Vibes,
  Cormorant_Garamond,
  Plus_Jakarta_Sans,
  Amiri,
} from "next/font/google";
import "./globals.css";

const greatVibes = Great_Vibes({
  weight: "400",
  variable: "--font-script",
  subsets: ["latin"],
});

const cormorant = Cormorant_Garamond({
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  subsets: ["latin"],
});

const jakarta = Plus_Jakarta_Sans({
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  subsets: ["latin"],
});

const amiri = Amiri({
  weight: ["400", "700"],
  variable: "--font-arabic",
  subsets: ["arabic"],
});

export const metadata: Metadata = {
  title: "Undangan Pernikahan Digital — Ahmad & Siti",
  description:
    "Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Anda untuk menghadiri acara pernikahan kami.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${greatVibes.variable} ${cormorant.variable} ${jakarta.variable} ${amiri.variable} scroll-smooth`}
    >
      <body className="min-h-screen bg-[#FAF8F3] text-[#2A2F24] font-sans antialiased selection:bg-[#3B4430] selection:text-[#FAF8F3]">
        {children}
      </body>
    </html>
  );
}
