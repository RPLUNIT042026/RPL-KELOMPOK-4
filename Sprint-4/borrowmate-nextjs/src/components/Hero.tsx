import Link from "next/link";
import { ArrowLeft, Sparkles } from "lucide-react";
import { Hero3DCanvas } from "./Hero3DCanvas";

interface HeroProps {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  backHref?: string;
  backLabel?: string;
  actions?: React.ReactNode;
  show3D?: boolean;
}

export function Hero({
  title,
  subtitle,
  eyebrow,
  backHref,
  backLabel,
  actions,
  show3D = false,
}: HeroProps) {
  return (
    <section className="hero on-dark">
      {/* Cahaya latar & ornamen geometris lembut */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-sage/18 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 left-1/3 h-72 w-72 rounded-full bg-lake/18 blur-3xl"
      />
      <svg
        aria-hidden="true"
        viewBox="0 0 400 180"
        fill="none"
        className="pointer-events-none absolute left-0 top-0 h-44 w-96 opacity-20"
      >
        <circle cx="40" cy="30" r="110" stroke="#9DB8AA" strokeWidth="1" strokeDasharray="4 8" />
        <path d="M180 28v12M174 34h12" stroke="#F8E4D9" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="240" cy="130" r="3" fill="#8FB0C2" />
      </svg>

      <div className="hero-inner flex flex-col justify-between gap-6 md:flex-row md:items-center">
        <div className={show3D ? "max-w-xl" : "max-w-3xl"}>
          {backHref && (
            <Link href={backHref} className="back-link group">
              <ArrowLeft
                className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-1"
                aria-hidden="true"
              />
              <span>{backLabel ?? "Kembali"}</span>
            </Link>
          )}
          {eyebrow && (
            <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold tracking-wide text-sand backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{eyebrow}</span>
            </div>
          )}
          <h1 className="hero-title">{title}</h1>
          {subtitle && <p className="hero-sub">{subtitle}</p>}
          {actions && <div className="mt-5 flex flex-wrap gap-2.5">{actions}</div>}
        </div>

        {show3D ? (
          <div className="relative hidden shrink-0 md:block">
            <div className="relative flex h-52 w-64 items-center justify-center rounded-3xl border border-white/15 bg-white/5 shadow-2xl backdrop-blur-md lg:h-56 lg:w-72">
              <Hero3DCanvas className="h-full w-full" size="md" />
              <span className="pointer-events-none absolute bottom-2.5 right-3 rounded-full border border-white/15 bg-pine-deep/75 px-2.5 py-0.5 text-[10px] font-medium tracking-wider text-sage/95 uppercase backdrop-blur-xs">
                Geser / Klik 3D
              </span>
            </div>
          </div>
        ) : (
          <svg
            aria-hidden="true"
            viewBox="0 0 220 140"
            fill="none"
            className="sway-soft pointer-events-none hidden h-32 w-52 shrink-0 opacity-25 md:block"
          >
            <circle cx="140" cy="70" r="54" stroke="#9DB8AA" strokeWidth="1.2" strokeDasharray="5 7" />
            <circle cx="140" cy="70" r="32" stroke="#F8E4D9" strokeWidth="1" opacity="0.7" />
            <rect
              x="76"
              y="44"
              width="48"
              height="48"
              rx="12"
              transform="rotate(-12 76 44)"
              stroke="#8FB0C2"
              strokeWidth="1.4"
              fill="#183029"
              fillOpacity="0.45"
            />
            <path d="M52 96v14M45 103h14" stroke="#F8E4D9" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        )}
      </div>
    </section>
  );
}
