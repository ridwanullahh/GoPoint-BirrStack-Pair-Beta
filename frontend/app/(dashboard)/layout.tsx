'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { BottomNav } from '@/components/layout/bottom-nav';
import { isLoggedIn } from '@/src/lib/api-fleet';

// Static-export auth gate: the old middleware.ts redirected unauthenticated
// visitors away from /dashboard* before render. In the zero-worker export the
// same gate runs client-side: no token → /login?redirect=<current path>.
export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isLoggedIn()) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname || '/dashboard')}`);
    }
  }, [router, pathname]);

  return (
    <div className="min-h-screen bg-background pb-16">
      {children}
      <BottomNav />
    </div>
  );
}
