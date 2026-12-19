import Link from "next/link";

interface EmptyStateProps {
  title: string;
  description: string;
  actionHref?: string;
  actionLabel?: string;
}

export function EmptyState({ title, description, actionHref, actionLabel }: EmptyStateProps) {
  return (
    <div className="glass-panel pop-in relative overflow-hidden p-8 text-center sm:p-12">
      <div className="sway-soft mx-auto mb-5 flex h-24 w-24 items-center justify-center rounded-3xl border border-pine-border/35 bg-gradient-to-br from-white to-mist shadow-lg shadow-pine/10">
        <svg
          aria-hidden="true"
          viewBox="0 0 80 80"
          fill="none"
          className="h-16 w-16 text-pine"
        >
          <rect
            x="16"
            y="26"
            width="48"
            height="36"
            rx="8"
            fill="#FFFFFF"
            stroke="currentColor"
            strokeWidth="2.2"
          />
          <path
            d="M16 38h15l4 6h10l4-6h15"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M27 18l4-5M40 15v-6M53 18l-4-5"
            stroke="#6E8F80"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle cx="58" cy="24" r="5" fill="#F8E4D9" stroke="currentColor" strokeWidth="1.8" />
        </svg>
      </div>
      <h2 className="section-title text-2xl">{title}</h2>
      <p className="muted mx-auto mt-2 max-w-md text-sm leading-relaxed">{description}</p>
      {actionHref && actionLabel && (
        <div className="mt-6">
          <Link href={actionHref} className="btn btn-primary">
            {actionLabel}
          </Link>
        </div>
      )}
    </div>
  );
}
