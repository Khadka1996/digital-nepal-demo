import type { Metadata } from "next";
import { Inter, Noto_Sans_Devanagari } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["400", "500", "600", "700", "800"],
});

const notoNp = Noto_Sans_Devanagari({
  subsets: ["devanagari"],
  variable: "--font-noto-np",
  weight: ["500", "700"],
});

export const metadata: Metadata = {
  title: "Digital Nepal — Central Portal",
  description: "Digital Nepal Citizen Ecosystem — Central Administration Portal (design preview)",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${notoNp.variable}`}>
      <body className="font-sans">{children}</body>
    </html>
  );
}
