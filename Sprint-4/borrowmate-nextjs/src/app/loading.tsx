export default function Loading() {
  return (
    <div className="min-h-screen animate-pulse">
      <div className="h-16 bg-pine-deep/90" />
      <div className="h-44 bg-gradient-to-br from-pine-deep via-pine to-pine-mid" />
      <div className="container-page py-8">
        <div className="mb-6 h-16 rounded-2xl bg-white/70" />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <div className="h-72 rounded-2xl bg-white/70" />
          <div className="h-72 rounded-2xl bg-white/70" />
          <div className="h-72 rounded-2xl bg-white/70" />
        </div>
      </div>
    </div>
  );
}
