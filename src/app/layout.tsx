import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

// Mengimpor font dari Google Fonts secara otomatis melalui Next.js
const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-plus-jakarta-sans", // Membuat variabel CSS untuk font
});

export const metadata: Metadata = {
  title: "Dashboard Dinas Pendidikan Kabupaten Garut",
  description: "Pusat Data Terintegrasi",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${plusJakartaSans.variable} h-full`}>
      <body className="h-full font-sans antialiased">
        {children}
      </body>
    </html>
  );
}