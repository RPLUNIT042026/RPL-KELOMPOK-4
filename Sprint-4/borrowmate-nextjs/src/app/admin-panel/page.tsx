import { ArrowLeftRight, Package, Users } from "lucide-react";
import { AdminTabs } from "@/components/AdminTabs";
import { AppShell } from "@/components/AppShell";
import { Hero } from "@/components/Hero";
import { StatusBadge } from "@/components/StatusBadge";
import { Tilt3DCard } from "@/components/Tilt3DCard";
import { requirePageAdmin } from "@/lib/services/auth";
import { getAdminDashboardData, getUnreadNotificationCount } from "@/lib/services/queries";

export default async function AdminDashboardPage() {
  const user = await requirePageAdmin();
  const [unreadCount, data] = await Promise.all([
    getUnreadNotificationCount(user.id),
    getAdminDashboardData(),
  ]);

  return (
    <AppShell
      user={user}
      unreadCount={unreadCount}
      active="admin"
      hero={
        <Hero
          eyebrow="Administrasi"
          title="Panel Admin"
          subtitle="Ringkasan statistik pengguna, barang, dan transaksi BorrowMate."
        />
      }
    >
      <AdminTabs activeTab="dashboard" />

      <div className="stagger mb-6 grid gap-5 sm:grid-cols-3">
        <Tilt3DCard>
          <div className="card lift flex items-center justify-between p-6">
            <div>
              <p className="muted text-sm font-medium">Total Pengguna</p>
              <p className="mt-1 font-serif text-3xl font-bold text-pine">{data.stats.user_total}</p>
            </div>
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-mist text-pine shadow-2xs">
              <Users className="h-6 w-6" aria-hidden="true" />
            </span>
          </div>
        </Tilt3DCard>

        <Tilt3DCard>
          <div className="card lift flex items-center justify-between p-6">
            <div>
              <p className="muted text-sm font-medium">Total Barang</p>
              <p className="mt-1 font-serif text-3xl font-bold text-pine">{data.stats.item_total}</p>
            </div>
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sand/70 text-pine shadow-2xs">
              <Package className="h-6 w-6" aria-hidden="true" />
            </span>
          </div>
        </Tilt3DCard>

        <Tilt3DCard>
          <div className="card lift flex items-center justify-between p-6">
            <div>
              <p className="muted text-sm font-medium">Total Transaksi</p>
              <p className="mt-1 font-serif text-3xl font-bold text-pine">{data.stats.tx_total}</p>
            </div>
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-lake/25 text-lake-dark shadow-2xs">
              <ArrowLeftRight className="h-6 w-6" aria-hidden="true" />
            </span>
          </div>
        </Tilt3DCard>
      </div>

      <div className="card overflow-hidden p-6">
        <h2 className="section-title mb-4">Distribusi Status Transaksi</h2>
        <div className="overflow-x-auto">
          <table className="table-base">
            <caption className="sr-only">Ringkasan jumlah transaksi berdasarkan status</caption>
            <thead>
              <tr>
                <th scope="col">Status</th>
                <th scope="col">Jumlah</th>
                <th scope="col">Persentase</th>
              </tr>
            </thead>
            <tbody>
              {data.perStatus.map((row) => (
                <tr key={row.key}>
                  <th scope="row">
                    <StatusBadge status={row.key} />
                  </th>
                  <td className="font-semibold text-pine">{row.count}</td>
                  <td className="w-56">
                    <div className="flex items-center gap-3">
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-mist">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-pine to-sage transition-all duration-500"
                          style={{ width: `${Math.min(100, Math.max(0, row.percent))}%` }}
                        />
                      </div>
                      <span className="w-10 text-right text-sm font-semibold text-pine">
                        {row.percent}%
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}
