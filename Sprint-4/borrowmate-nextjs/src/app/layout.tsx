import type { Metadata } from "next";
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-fraunces",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "BorrowMate",
    template: "%s · BorrowMate",
  },
  description: "Aplikasi web peminjaman barang antar mahasiswa.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`bg-mist ${fraunces.variable} ${plusJakarta.variable}`}>
      <body className="min-h-screen font-sans text-base text-pine antialiased selection:bg-sage/45 selection:text-pine-deep">
        <a href="#main" className="skip-link">
          Lewati ke konten utama
        </a>
        <div className="bg-decor" aria-hidden="true">
          <i className="blob blob-1" />
          <i className="blob blob-2" />
          <i className="blob blob-3" />
          <svg
            className="bg-ornament-arc"
            viewBox="0 0 420 420"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <circle
              cx="210"
              cy="210"
              r="180"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeDasharray="6 10"
            />
            <circle cx="210" cy="210" r="126" stroke="currentColor" strokeWidth="1" />
          </svg>
        </div>
        {children}
      </body>
    </html>
  );
}
