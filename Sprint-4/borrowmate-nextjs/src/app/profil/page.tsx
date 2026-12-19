import { Star } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Hero } from "@/components/Hero";
import { ProfileForm } from "@/components/ProfileForm";
import { displayName, requirePageUser } from "@/lib/services/auth";
import { getProfileReviews, getUnreadNotificationCount } from "@/lib/services/queries";

export default async function ProfilePage() {
  const user = await requirePageUser();
  const [unreadCount, reviewData] = await Promise.all([
    getUnreadNotificationCount(user.id),
    getProfileReviews(user.id),
  ]);

  const name = displayName(user);
  const initials =
    name
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? "")
      .join("") || "?";

  return (
    <AppShell
      user={user}
      unreadCount={unreadCount}
      active="profil"
      hero={
        <Hero
          eyebrow="Akun Mahasiswa"
          title="Profil Saya"
          subtitle="Kelola informasi akun dan lihat ulasan yang diterima."
        />
      }
    >
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ProfileForm profile={user} />
        </div>

        <aside className="space-y-5">
          <div className="card overflow-hidden">
            <div className="h-16 bg-gradient-to-r from-pine-deep via-pine to-sage/80" />
            <div className="px-6 pb-6">
              <div className="-mt-8 flex items-end gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl border-4 border-white bg-pine font-serif text-xl font-bold text-white shadow-md">
                  {initials}
                </div>
                <div className="pb-1">
                  <h2 className="section-title">{name}</h2>
                  <p className="muted text-xs font-medium">NIM: {user.nim || "-"}</p>
                </div>
              </div>
              <div className="mt-5 flex items-center gap-2.5 rounded-xl border border-pine/10 bg-mist/60 px-3.5 py-2.5">
                <Star className="h-5 w-5 fill-current text-pine" aria-hidden="true" />
                {reviewData.ratingCount > 0 ? (
                  <span className="text-sm font-semibold text-pine">
                    {reviewData.ratingAvg} / 5 ({reviewData.ratingCount} ulasan)
                  </span>
                ) : (
                  <span className="muted text-sm">Belum ada ulasan</span>
                )}
              </div>
            </div>
          </div>

          <div className="card p-6">
            <h2 className="section-title">Ulasan Terbaru</h2>
            {reviewData.reviews.length === 0 ? (
              <p className="muted mt-2 text-sm">Belum ada ulasan yang diterima.</p>
            ) : (
              <ul className="mt-3 space-y-3">
                {reviewData.reviews.map((r) => (
                  <li
                    key={r.id}
                    className="rounded-xl border border-pine/10 bg-mist/40 p-3 text-sm"
                  >
                    <div className="flex items-center justify-between">
                      <strong className="text-pine">
                        {r.reviewer?.full_name || r.reviewer?.username || "Pengguna"}
                      </strong>
                      <span className="rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-pine shadow-2xs">
                        {r.rating} / 5
                      </span>
                    </div>
                    <p className="muted mt-1.5 text-sm">{r.comment || "Tanpa komentar."}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </AppShell>
  );
}
