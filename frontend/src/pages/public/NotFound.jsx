import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="container-page flex flex-col items-center justify-center py-24 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-forest-50 text-forest-700">
        <Compass className="h-8 w-8" />
      </div>
      <h1 className="mt-5 text-3xl font-extrabold text-forest-800">Page Not Found</h1>
      <p className="mt-2 max-w-md text-sm text-forest-600">
        The trail you followed does not exist. Let’s take you back to explore Sri Lanka.
      </p>
      <Link to="/" className="btn-primary mt-6">
        Return Home
      </Link>
    </div>
  );
}
