import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { getSiteUrl, isSearchIndexAllowed } from "@/lib/seo";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export function generateMetadata(): Metadata {
  const siteUrl = getSiteUrl();
  const allowIndex = isSearchIndexAllowed();

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: "Griya SI Kost & Homestay Pontianak | Luas, Bersih & Tenang",
      template: "%s | Griya SI Kost & Homestay",
    },
    description:
      "Kost campur dan homestay strategis di Jl. M. Sohor Komp. Sumatera Indah No. 38, Pontianak. Tersedia kamar Non-AC & AC, sewa harian (min. 3 hari), bulanan, dan tahunan.",
    keywords: [
      "kost pontianak",
      "griya si kost",
      "homestay pontianak",
      "kost campur pontianak",
      "kost dekat gor pontianak",
      "kost jalan m sohor pontianak",
      "kost harian pontianak",
      "kost bulanan pontianak",
    ],
    alternates: {
      canonical: "/",
    },
    robots: allowIndex
      ? {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-image-preview": "large",
            "max-snippet": -1,
          },
        }
      : {
          index: false,
          follow: false,
        },
    openGraph: {
      title: "Griya SI Kost & Homestay Pontianak",
      description:
        "Kost campur luas, bersih, dan tenang di tengah kota Pontianak. Mulai dari Rp 700.000/bulan.",
      url: "/",
      siteName: "Griya SI Kost & Homestay",
      type: "website",
      locale: "id_ID",
      images: [
        {
          url: "/images/kamarac.jpeg",
          width: 1200,
          height: 630,
          alt: "Griya SI Kost & Homestay Pontianak",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: "Griya SI Kost & Homestay Pontianak",
      description:
        "Kost campur luas, bersih, dan tenang di tengah kota Pontianak. Mulai dari Rp 700.000/bulan.",
      images: ["/images/kamarac.jpeg"],
    },
  };
}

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
