import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { AppShell } from "@/components/layout/AppShell";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const jetBrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#090D0B",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: "LogiK — Laboratorio Algorítmico · Tecnología con Criterio",
  description:
    "Plataforma ERP oficial LogiK: laptops empresariales refurbished certificadas, POS multi-moneda, servicio técnico y finanzas.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "LogiK",
  },
  icons: {
    icon: "/icons/logik-icon-192.png",
    apple: "/icons/logik-icon-192.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${plusJakartaSans.variable} ${inter.variable} ${jetBrainsMono.variable}`}
    >
      <body className="font-sans bg-[#F6F8FB] text-[#090D0B] antialiased">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
