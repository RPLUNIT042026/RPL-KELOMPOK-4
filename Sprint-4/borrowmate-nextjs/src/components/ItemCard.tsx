import Link from "next/link";
import { ArrowUpRight, Image as ImageIcon, MapPin, Sparkles } from "lucide-react";
import type { Item } from "@/lib/domain/types";
import { getCoverImage } from "@/lib/services/queries";
import { Tilt3DCard } from "./Tilt3DCard";

export function ItemCard({ item, viewerId }: { item: Item; viewerId: string }) {
  const cover = getCoverImage(item);
  const isOwner = item.owner_id === viewerId;
  const ownerName = item.owner?.full_name || item.owner?.username || "Mahasiswa";
  const ownerInitial = ownerName[0]?.toUpperCase() || "M";

  return (
    <Tilt3DCard className="h-full" maxTilt={7}>
      <article className="card-catalog lift group relative flex h-full flex-col overflow-hidden p-2.5 transition-all duration-300 hover:border-sage/70">
        {/* Inset rounded media frame */}
        <Link
          href={`/barang/${item.id}`}
          className="img-sheen relative block aspect-[4/3] w-full overflow-hidden rounded-xl bg-mist ring-1 ring-inset ring-pine/10"
        >
          {cover ? (
            <img
              src={cover.public_url}
              alt={item.title}
              className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-107"
            />
          ) : (
            <div className="photo-ph h-full w-full">
              <ImageIcon
                className="h-10 w-10 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3"
                aria-hidden="true"
              />
            </div>
          )}

          {/* Soft gradient scrim on hover */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-pine-deep/60 via-pine-deep/10 to-transparent opacity-25 transition-opacity duration-300 group-hover:opacity-80"
          />

          {/* Top-left category glass pill */}
          <span className="absolute left-2.5 top-2.5 rounded-full border border-white/65 bg-white/85 px-3 py-1 text-[11px] font-semibold tracking-wide text-pine shadow-sm backdrop-blur-md transition-transform duration-200 group-hover:-translate-y-0.5">
            {item.category?.name ?? "Umum"}
          </span>

          {/* Top-right availability badge */}
          <span
            className={`absolute right-2.5 top-2.5 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold shadow-sm backdrop-blur-md ${
              item.on_loan
                ? "border-white/50 bg-sand/90 text-pine-deep"
                : "border-white/60 bg-status-selesai/95 text-pine-deep"
            }`}
          >
            {!item.on_loan && <span className="status-dot" aria-hidden="true" />}
            {item.on_loan ? "Dipinjam" : "Tersedia"}
          </span>

          {/* Bottom-right floating action pill on hover */}
          <span
            aria-hidden="true"
            className="absolute bottom-2.5 right-2.5 inline-flex translate-y-2 items-center gap-1 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-pine-deep opacity-0 shadow-md backdrop-blur-md transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100"
          >
            Lihat detail
            <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </Link>

        {/* Card body */}
        <div className="flex flex-1 flex-col px-2 pb-2 pt-3.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-md bg-mist/90 px-2 py-0.5 text-[11px] font-semibold text-pine-soft">
              <Sparkles className="h-3 w-3 text-pine" aria-hidden="true" />
              {item.condition}
            </span>
            {isOwner && (
              <span className="inline-flex items-center rounded-md bg-lake/20 px-2 py-0.5 text-[11px] font-semibold text-lake-dark">
                Milik Anda
              </span>
            )}
          </div>

          <h2 className="mt-2 font-serif text-lg font-bold tracking-tight text-pine">
            <Link
              href={`/barang/${item.id}`}
              className="decoration-sage/80 decoration-2 underline-offset-4 hover:underline"
            >
              {item.title}
            </Link>
          </h2>
          <p className="muted mt-1 line-clamp-2 text-sm leading-relaxed">{item.description}</p>

          {/* Footer pill */}
          <div className="mt-auto pt-3.5">
            <div className="flex items-center justify-between gap-2 rounded-xl border border-pine/8 bg-mist/60 px-3 py-2 text-xs text-pine-soft transition-colors duration-200 group-hover:bg-mist">
              <span className="flex items-center gap-1.5 truncate">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-pine" aria-hidden="true" />
                <span className="truncate font-medium">{item.pickup_location}</span>
              </span>
              <span className="inline-flex shrink-0 items-center gap-1.5 font-semibold text-pine">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-br from-pine to-pine-mid text-[10px] font-bold text-white shadow-2xs">
                  {ownerInitial}
                </span>
                <span className="max-w-[90px] truncate">{ownerName}</span>
              </span>
            </div>
          </div>
        </div>
      </article>
    </Tilt3DCard>
  );
}
