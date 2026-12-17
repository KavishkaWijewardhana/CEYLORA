import { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import { PageSkeleton } from '../components/common/Loader';

export default function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-ivory text-forest-800">
      <Navbar />
      <main className="flex-1">
        <Suspense fallback={<PageSkeleton />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
