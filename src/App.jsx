import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';

function FoundationHome() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6 text-center bg-slate-950 text-slate-100">
      <div className="max-w-2xl space-y-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-sky-500/30 bg-sky-500/10 px-4 py-1.5 text-xs font-medium text-sky-300">
          Phase 1 Foundation Ready
        </div>
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-white">
          WeJAG Technologies
        </h1>
        <p className="text-slate-400 text-base sm:text-lg">
          Web &amp; Mobile Application Development — Scalable Company Website &amp; Custom CMS
          Foundation.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
          <Link
            to="/admin/login"
            className="rounded-lg bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-500 transition-colors"
          >
            Admin Portal
          </Link>
        </div>
      </div>
    </main>
  );
}

function AdminPlaceholder() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6 text-center bg-slate-950 text-slate-100">
      <h1 className="text-2xl font-bold text-white">WeJAG Admin CMS</h1>
      <p className="mt-2 text-sm text-slate-400">
        Authentication &amp; Dashboard will be implemented in Phase 3.
      </p>
      <Link to="/" className="mt-6 text-sm text-sky-400 hover:underline">
        Back to Home
      </Link>
    </main>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<FoundationHome />} />
        <Route path="/admin/*" element={<AdminPlaceholder />} />
        <Route path="*" element={<FoundationHome />} />
      </Routes>
    </BrowserRouter>
  );
}
