import type { Metadata } from "next";
import { Afacad, Afacad_Flux, Plus_Jakarta_Sans } from "next/font/google";
import { getSiteUrl, isSearchIndexAllowed } from "@/lib/seo";
import "./globals.css";

const afacad = Afacad({
  variable: "--font-afacad",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const afacadFlux = Afacad_Flux({
  variable: "--font-afacad-flux",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export function generateMetadata(): Metadata {
  const siteUrl = getSiteUrl();
  const allowIndex = isSearchIndexAllowed();

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: "Griya SI Kost dan Homestay Pontianak | Kost Bersih, Aman, dan Nyaman",
      template: "%s | Griya SI Kost dan Homestay",
    },
    description:
      "Kost campur strategis di Jl. M. Sohor, Komp. Sumatera Indah No. 38, Akcaya, Pontianak Selatan. Tersedia Kamar Non AC & Kamar AC, sewa harian (min. 3 hari), bulanan, dan tahunan.",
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
      title: "Griya SI Kost dan Homestay Pontianak",
      description:
        "Kost campur strategis di tengah kota Pontianak. Mulai dari Rp 700.000/bulan.",
      url: "/",
      siteName: "Griya SI Kost dan Homestay",
      type: "website",
      locale: "id_ID",
      images: [
        {
          url: "/figma/hero-room.png",
          width: 1200,
          height: 630,
          alt: "Griya SI Kost dan Homestay Pontianak",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: "Griya SI Kost dan Homestay Pontianak",
      description:
        "Kost campur strategis di tengah kota Pontianak. Mulai dari Rp 700.000/bulan.",
      images: ["/figma/hero-room.png"],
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
      className={`${afacad.variable} ${afacadFlux.variable} ${plusJakartaSans.variable} h-full scroll-smooth antialiased`}
    >
      <body className="min-h-full flex flex-col bg-white text-[#1A1A1A] font-sans">
        {children}
      </body>
    </html>
  );
}
