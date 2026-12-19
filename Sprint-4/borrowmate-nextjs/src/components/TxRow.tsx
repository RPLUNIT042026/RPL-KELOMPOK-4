import Link from "next/link";
import { ArrowUpRight, Calendar, Image as ImageIcon } from "lucide-react";
import { fmtPeriod, isTransactionLate } from "@/lib/domain/dates";
import type { Transaction } from "@/lib/domain/types";
import { getCoverImage } from "@/lib/services/queries";
import { LateFlag, StatusBadge } from "./StatusBadge";

export function TxRow({ tx, viewerId }: { tx: Transaction; viewerId: string }) {
  const item = tx.item;
  const cover = item ? getCoverImage(item) : null;
  const isOwner = item?.owner_id === viewerId;
  const counterparty = isOwner
    ? tx.borrower?.full_name || tx.borrower?.username || "Peminjam"
    : item?.owner?.full_name || item?.owner?.username || "Pemilik";
  const initial = counterparty[0]?.toUpperCase() || "U";
  const late = isTransactionLate(tx.status, tx.end_date, tx.returned_at);

  return (
    <article className="card-catalog lift group relative flex flex-col justify-between gap-4 overflow-hidden p-4 transition-all duration-300 hover:border-sage/70 sm:flex-row sm:items-center sm:p-5">
      <div className="flex items-start gap-4">
        <Link
          href={`/transaksi/${tx.id}`}
          className="img-sheen h-18 w-18 shrink-0 overflow-hidden rounded-2xl border border-pine/10 bg-mist shadow-2xs ring-1 ring-inset ring-black/5"
        >
          {cover ? (
            <img
              src={cover.public_url}
              alt={item?.title ?? "Barang"}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="photo-ph h-full w-full">
              <ImageIcon className="h-6 w-6" aria-hidden="true" />
            </div>
          )}
        </Link>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={tx.status} />
            {late && <LateFlag />}
          </div>
          <h2 className="mt-2 font-serif text-lg font-bold tracking-tight text-pine">
            <Link
              href={`/transaksi/${tx.id}`}
              className="decoration-sage/80 decoration-2 underline-offset-4 hover:underline"
            >
              {item?.title ?? `Transaksi #${tx.id}`}
            </Link>
          </h2>
          <div className="muted mt-1.5 flex flex-wrap items-center gap-2 text-xs sm:text-sm">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-mist/80 px-2.5 py-1 font-medium text-pine">
              <Calendar className="h-3.5 w-3.5 text-pine" aria-hidden="true" />
              {fmtPeriod(tx.start_date, tx.end_date)}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-mist/50 px-2.5 py-1">
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-pine text-[9px] font-bold text-white">
                {initial}
              </span>
              <span>{isOwner ? "Peminjam:" : "Pemilik:"}</span>
              <strong className="font-semibold text-pine">{counterparty}</strong>
            </span>
          </div>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <Link
          href={`/transaksi/${tx.id}`}
          className="btn btn-secondary rounded-full px-4 text-sm group-hover:border-pine group-hover:bg-pine group-hover:text-white"
        >
          Detail
          <ArrowUpRight
            className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            aria-hidden="true"
          />
        </Link>
      </div>
    </article>
  );
}
