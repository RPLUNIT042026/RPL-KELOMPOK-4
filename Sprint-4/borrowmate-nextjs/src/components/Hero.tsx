import Link from "next/link";
import { ArrowLeft } from "lucide-react";

interface HeroProps {
  title: string;
  subtitle?: string;
  backHref?: string;
  backLabel?: string;
  actions?: React.ReactNode;
}

export function Hero({ title, subtitle, backHref, backLabel, actions }: HeroProps) {
  return (
    <section className="hero on-dark">
      {/* Ornamen vektor bernuansa kartu pinjam & perlengkapan kampus */}
      <svg
        aria-hidden="true"
        viewBox="0 0 320 200"
        fill="none"
        className="sway-soft pointer-events-none absolute -right-8 top-1/2 hidden h-52 w-80 -translate-y-1/2 opacity-25 md:block lg:right-4"
      >
        <circle
          cx="195"
          cy="102"
          r="74"
          stroke="#9DB8AA"
          strokeWidth="1.5"
          strokeDasharray="5 7"
          className="dash-animate"
        />
        <rect
          x="130"
          y="46"
          width="112"
          height="78"
          rx="14"
          transform="rotate(-7 130 46)"
          fill="#1F3A32"
          fillOpacity="0.45"
          stroke="#9DB8AA"
          strokeWidth="1.5"
        />
        <path
          d="M148 70h48M148 86h72M148 100h38"
          transform="rotate(-7 130 46)"
          stroke="#F8E4D9"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <circle cx="256" cy="54" r="14" fill="#F8E4D9" fillOpacity="0.22" stroke="#F8E4D9" strokeWidth="1.5" />
        <path d="M256 46v16M248 54h16" stroke="#F8E4D9" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="98" cy="140" r="8" fill="#8FB0C2" fillOpacity="0.35" />
      </svg>

      <div className="hero-inner flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          {backHref && (
            <Link href={backHref} className="back-link group">
              <ArrowLeft className="h-5 w-5 transition-transform duration-200 group-hover:-translate-x-1" aria-hidden="true" />
              <span>{backLabel ?? "Kembali"}</span>
            </Link>
          )}
          <h1 className="hero-title">{title}</h1>
          {subtitle && <p className="hero-sub">{subtitle}</p>}
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
    </section>
  );
}
