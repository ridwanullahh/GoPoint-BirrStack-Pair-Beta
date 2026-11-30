'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Api, isLoggedIn, type CertificateRecord } from '@/src/lib/api-fleet';
import toast from 'react-hot-toast';

export default function CertificatesPage() {
  const router = useRouter();
  const [certificates, setCertificates] = useState<CertificateRecord[]>([]);
  const [selected, setSelected] = useState<CertificateRecord | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!isLoggedIn()) {
      router.replace('/login?redirect=%2Fcertificates');
      return;
    }
    loadCertificates();
  }, [router]);

  const loadCertificates = async () => {
    try {
      // Completed courses first, then each course's certificate from the pair backend.
      const progressData = await Api.progressList();
      const completed = (progressData.data || []).filter((p: any) => p.completedAt || p.completed);

      const results = await Promise.all(
        completed.map(async (p) => {
          try {
            const res = await Api.certificate(String(p.minicourseId));
            return res.data || null;
          } catch {
            return null; // not completed / not issued
          }
        })
      );
      const certs = results.filter(Boolean) as CertificateRecord[];
      // Fetch the titles for display.
      await Promise.all(
        certs.map(async (cert) => {
          if (cert.minicourseTitle) return;
          try {
            const res = await Api.minicourse(String(cert.minicourseId));
            cert.minicourseTitle = res.data?.minicourse?.title || '';
          } catch { /* keep blank */ }
        })
      );
      setCertificates(certs);
    } catch (error) {
      console.error('Error loading certificates:', error);
      toast.error('Failed to load certificates');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  // ── Certificate full view ──
  if (selected) {
    return (
      <div className="min-h-screen bg-background p-4">
        <div className="max-w-3xl mx-auto">
          <Button onClick={() => setSelected(null)} variant="outline" className="mb-6">
            ← Back to Certificates
          </Button>

          <div className="bg-white rounded-2xl shadow-elevated overflow-hidden border-8 border-double border-[#F2B91C]">
            <div className="bg-gradient-to-br from-[#05B34D] to-[#04A043] p-8 text-center">
              <p className="text-white/80 text-sm uppercase tracking-widest mb-2">Points Learning Platform</p>
              <h1 className="text-3xl font-bold text-white">Certificate of Completion</h1>
            </div>
            <div className="p-10 text-center">
              <p className="text-muted-foreground mb-2">This certifies that</p>
              <p className="text-3xl font-bold text-[#181F25] mb-6">{selected.userName || 'Student'}</p>
              <p className="text-muted-foreground mb-2">has successfully completed</p>
              <p className="text-2xl font-semibold text-[#05B34D] mb-8">{selected.minicourseTitle || 'Mini-course'}</p>
              <div className="flex items-center justify-center gap-8 text-sm text-muted-foreground mb-8">
                <span>
                  Completed:{' '}
                  {selected.completedAt ? new Date(selected.completedAt).toLocaleDateString() : '—'}
                </span>
                <span>
                  Issued:{' '}
                  {selected.issuedAt ? new Date(selected.issuedAt).toLocaleDateString() : '—'}
                </span>
              </div>
              <div className="inline-block border-t-2 border-[#E5E7EB] pt-4 text-xs text-muted-foreground">
                Certificate ID: {selected.certificateId || '—'}
              </div>
            </div>
            <div className="pb-8 text-center text-sm">
              <p className="text-muted-foreground">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">My Certificates</h1>

        {certificates.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-elevated p-12 text-center">
            <p className="text-muted-foreground mb-4">No certificates yet</p>
            <p className="text-sm text-muted-foreground">
              Complete mini-courses to earn certificates
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {certificates.map((cert, i) => (
              <div
                key={String(cert.certificateId || i)}
                className="bg-white rounded-2xl shadow-elevated overflow-hidden"
              >
                <div className="bg-gradient-to-br from-accent to-accent/60 p-6 text-center">
                  <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg
                      className="w-8 h-8 text-accent"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
                      <path
                        fillRule="evenodd"
                        d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm9.707 5.707a1 1 0 00-1.414-1.414L9 12.586l-1.293-1.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </div>
                  <h3 className="text-white font-bold text-lg">Certificate of Completion</h3>
                </div>

                <div className="p-6">
                  <p className="font-semibold mb-2">{cert.minicourseTitle || cert.minicourseId}</p>
                  <p className="text-sm text-muted-foreground mb-4">
                    Completed on {cert.completedAt ? new Date(cert.completedAt).toLocaleDateString() : '—'}
                  </p>
                  <p className="text-xs text-muted-foreground mb-4">
                    Certificate ID: {cert.certificateId}
                  </p>

                  <Button className="w-full" variant="outline" onClick={() => setSelected(cert)}>
                    View Certificate
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ
