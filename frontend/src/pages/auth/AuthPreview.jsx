import { Link } from 'react-router-dom';
import { Lock } from 'lucide-react';

export default function AuthPreview({ mode = 'Sign In' }) {
  return (
    <div className="container-page py-20">
      <div className="mx-auto max-w-lg rounded-3xl border border-sand-200 bg-white p-8 text-center shadow-soft">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-forest-50 text-forest-700">
          <Lock className="h-7 w-7" />
        </div>
        <h1 className="mt-4 text-2xl font-extrabold text-forest-800">{mode} — Phase 3 Module</h1>
        <p className="mt-2 text-sm leading-relaxed text-forest-600">
          Public discovery pages (Phase 2) are live. Full JWT authentication, role-based registration
          (`tourist`, `hotel`, `guide`), and protected role dashboards will be built in Phase 3.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link to="/destinations" className="btn-primary">
            Explore Destinations
          </Link>
          <Link to="/hotels" className="btn-secondary">
            Browse Hotels
          </Link>
        </div>
      </div>
    </div>
  );
}
