// بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ

'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Lock, ShieldCheck, ArrowLeft } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { Api, isLoggedIn, type MiniCourse } from '@/src/lib/api-fleet';
import toast from 'react-hot-toast';

function CheckoutViewContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams.get('id') || '';
  const [minicourse, setMinicourse] = useState<MiniCourse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isPaying, setIsPaying] = useState(false);

  useEffect(() => {
    // Auth gate: checkout requires a signed-in member (token held client-side).
    if (!isLoggedIn()) {
      router.replace(`/login?redirect=${encodeURIComponent(`/checkout/view?id=${id}`)}`);
      return;
    }
    loadMinicourse();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const loadMinicourse = async () => {
    if (!id) {
      setIsLoading(false);
      return;
    }
    try {
      const data = await Api.minicourse(id);
      setMinicourse(data.data?.minicourse || null);
    } catch (error) {
      console.error('Error loading mini-course:', error);
      toast.error('Failed to load mini-course');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePayment = async () => {
    if (!minicourse) return;
    setIsPaying(true);
    try {
      const res = await Api.initializePayment([String(minicourse.id || minicourse.uid || id)], 'flutterwave');
      const d: any = res.data || {};

      if (d.free || !d.authorizationUrl) {
        // Price 0 → instant grant, no redirect URL.
        toast.success('Access granted — start learning!');
        router.push(`/learn/view?id=${minicourse.uid || minicourse.id || id}`);
        return;
      }

      // Redirect to the Flutterwave hosted checkout.
      window.location.href = d.authorizationUrl;
    } catch (error) {
      console.error('Payment error:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to process payment');
      setIsPaying(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#E9FBF1]">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#05B34D] border-t-transparent"></div>
      </div>
    );
  }

  if (!minicourse || !id) {
    return (
      <div className="min-h-screen bg-[#E9FBF1] flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl shadow-lg p-8 text-center max-w-md w-full">
          <Lock className="w-12 h-12 text-[#9CA3AF] mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-[#181F25] mb-2">Mini-course not found</h2>
          <Button onClick={() => router.push('/browse')} className="w-full">Back to Browse</Button>
        </div>
      </div>
    );
  }

  const price = minicourse.price || 0;

  return (
    <div className="min-h-screen bg-[#E9FBF1] p-4">
      <div className="max-w-2xl mx-auto">
        <Link href={`/minicourse/view?id=${minicourse.uid || minicourse.id || id}`} className="inline-flex items-center text-[#6B7280] hover:text-[#181F25] mb-4">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to course
        </Link>

        <div className="bg-white rounded-2xl shadow-lg p-6">
          <h1 className="text-2xl font-bold text-[#181F25] mb-6">Complete Your Purchase</h1>

          {/* Mini-course details */}
          <div className="border-2 border-[#E5E7EB] rounded-lg p-4 mb-6">
            <h3 className="font-semibold text-lg text-[#181F25] mb-2">{minicourse.title}</h3>
            <p className="text-sm text-[#6B7280] mb-4">{minicourse.description}</p>
            <div className="flex justify-between items-center">
              <span className="text-sm text-[#6B7280]">Price</span>
              <span className="text-2xl font-bold text-[#05B34D]">
                {price === 0 ? 'Free' : formatCurrency(price)}
              </span>
            </div>
          </div>

          {/* Payment method (pair backend exposes Flutterwave) */}
          {price > 0 && (
            <div className="mb-6">
              <p className="font-semibold text-[#181F25] mb-3">Payment Method</p>
              <div className="w-full p-4 border-2 border-[#05B34D] bg-[#E9FBF1] rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-[#181F25]">Pay with Card / Transfer / USSD</p>
                    <p className="text-sm text-[#6B7280]">Flutterwave — secure hosted checkout</p>
                  </div>
                  <ShieldCheck className="w-8 h-8 text-[#05B34D]" />
                </div>
              </div>
            </div>
          )}

          {/* Action buttons */}
          <div className="flex gap-3">
            <Button
              onClick={() => router.back()}
              variant="outline"
              className="flex-1 h-14"
              disabled={isPaying}
            >
              Cancel
            </Button>
            <Button
              onClick={handlePayment}
              className="flex-1 h-14 font-semibold"
              disabled={isPaying}
            >
              {isPaying ? 'Processing...' : price === 0 ? 'Start Free' : 'Pay Now'}
            </Button>
          </div>

          <p className="text-xs text-[#6B7280] text-center mt-4">
            {price === 0
              ? 'Free mini-courses are granted instantly after checkout.'
              : 'After payment you will be redirected back to verify and unlock the course.'}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutViewPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center min-h-screen bg-[#E9FBF1]">
        <div className="animate-spin rounded-full h-16 w-16 border-4 border-[#05B34D] border-t-transparent"></div>
      </div>
    }>
      <CheckoutViewContent />
    </Suspense>
  );
}

// لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ
