import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Griya SI Kost & Homestay Pontianak | Luas, Bersih & Tenang",
  description:
    "Kost campur dan homestay strategis di Jl. M. Sohor Komp. Sumatera Indah No. 38, Pontianak. Tersedia kamar Non-AC & AC, sewa harian (min. 3 hari), bulanan, dan tahunan.",
  keywords: [
    "kost pontianak",
    "griya si kost",
    "homestay pontianak",
    "kost campur pontianak",
    "kost dekat gor pontianak",
    "kost jalan m sohor pontianak",
  ],
  openGraph: {
    title: "Griya SI Kost & Homestay Pontianak",
    description:
      "Kost campur luas, bersih, dan tenang di tengah kota Pontianak. Mulai dari Rp 700.000/bulan.",
    type: "website",
    locale: "id_ID",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${geistSans.variable} ${geistMono.variable} h-full scroll-smooth antialiased`}
    >
      <body className="min-h-full flex flex-col bg-white text-[#22302B] font-sans">
        {children}
      </body>
    </html>
  );
}
