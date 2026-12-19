"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { useToast } from "@/components/ToastProvider";

export function MyItemActions({
  itemId,
  isAvailable,
  canDelete,
}: {
  itemId: number;
  isAvailable: boolean;
  canDelete: boolean;
}) {
  const router = useRouter();
  const toast = useToast();
  const [loading, setLoading] = useState(false);

  async function handleToggle() {
    setLoading(true);
    try {
      const res = await fetch(`/api/items/${itemId}/toggle`, { method: "POST" });
      if (res.ok) {
        toast.success(isAvailable ? "Barang disembunyikan dari katalog." : "Barang ditampilkan di katalog.");
      } else {
        toast.error("Gagal mengubah status barang.");
      }
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete() {
    if (!window.confirm("Hapus barang ini secara permanen?")) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/items/${itemId}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        toast.error(data.error ?? "Gagal menghapus barang.");
        return;
      }
      toast.success("Barang berhasil dihapus.");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Link href={`/barang-saya/${itemId}/ubah`} className="btn btn-secondary">
        <Pencil className="h-4 w-4" aria-hidden="true" />
        Ubah
      </Link>
      <button
        type="button"
        onClick={handleToggle}
        disabled={loading}
        className="btn btn-secondary"
      >
        {isAvailable ? "Sembunyikan" : "Tampilkan"}
      </button>
      {canDelete && (
        <button
          type="button"
          onClick={handleDelete}
          disabled={loading}
          className="btn btn-warn"
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
          Hapus
        </button>
      )}
    </div>
  );
}
