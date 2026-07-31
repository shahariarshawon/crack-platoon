export default function LoadingPage() {
  return (
    <main className="flex min-h-screen items-center justify-center">
      <div className="text-center">
        <div
          className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-emerald-600"
          aria-label="Loading"
        />

        <p className="mt-4 font-medium text-slate-600">Loading...</p>
      </div>
    </main>
  );
}