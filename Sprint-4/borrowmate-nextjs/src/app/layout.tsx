import type { Metadata } from "next";
import { ToastProvider } from "@/components/ToastProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "BorrowMate",
    template: "%s · BorrowMate",
  },
  description: "Aplikasi web peminjaman barang antar mahasiswa.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className="bg-mist"
      style={
        {
          "--font-fraunces": '"Fraunces"',
          "--font-jakarta": '"Plus Jakarta Sans"',
        } as React.CSSProperties
      }
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.getItem("borrowmate-theme")==="dark"){document.documentElement.classList.add("dark")}}catch(e){}`,
          }}
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Fraunces:wght@600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
        />
      </head>
      <body className="min-h-screen font-sans text-base text-pine antialiased selection:bg-sage/45 selection:text-pine-deep">
        <a href="#main" className="skip-link">
          Lewati ke konten utama
        </a>
        <div className="bg-decor" aria-hidden="true">
          {/* Mesh aurora blobs */}
          <i className="blob blob-1" />
          <i className="blob blob-2" />
          <i className="blob blob-3" />
          <i className="aurora-beam" />

          {/* Ornamen sudut kiri atas: cincin & bintang kampus */}
          <svg
            className="bg-ornament-top"
            viewBox="0 0 360 360"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <circle
              cx="80"
              cy="80"
              r="140"
              stroke="currentColor"
              strokeWidth="1.2"
              strokeDasharray="4 8"
            />
            <circle cx="80" cy="80" r="92" stroke="currentColor" strokeWidth="1" opacity="0.7" />
            <path
              d="M235 64v18M226 73h18"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <rect
              x="190"
              y="145"
              width="18"
              height="18"
              rx="4"
              transform="rotate(24 190 145)"
              stroke="currentColor"
              strokeWidth="1.4"
            />
          </svg>

          {/* Ornamen sudut kanan bawah: kompas sirkulasi */}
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
            <circle cx="210" cy="210" r="70" stroke="currentColor" strokeWidth="1" strokeDasharray="3 6" />
            <circle cx="84" cy="140" r="6" fill="currentColor" opacity="0.45" />
            <path
              d="M128 76v14M121 83h14"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>

          {/* Aksen geometris mengambang di tepi kanan */}
          <svg
            className="bg-ornament-right"
            viewBox="0 0 140 240"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <rect
              x="54"
              y="32"
              width="34"
              height="34"
              rx="8"
              transform="rotate(18 54 32)"
              fill="#F8E4D9"
              fillOpacity="0.45"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <circle cx="88" cy="128" r="22" stroke="currentColor" strokeWidth="1.4" strokeDasharray="4 5" />
            <circle cx="88" cy="128" r="6" fill="#9DB8AA" fillOpacity="0.5" />
            <path d="M40 176v16M32 184h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </div>
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
