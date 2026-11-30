'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Api } from '@/src/lib/api-fleet';
import { toast } from 'react-hot-toast';
import { Suspense } from 'react';

type VerifyStatus = 'verifying' | 'success' | 'pending' | 'failed';

function PaymentCallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<VerifyStatus>('verifying');

  useEffect(() => {
    verifyPayment();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const verifyPayment = async () => {
    const reference = searchParams.get('reference') || searchParams.get('paymentReference');

    if (!reference) {
      setStatus('failed');
      toast.error('Invalid payment reference');
      return;
    }

    try {
      const data = await Api.verifyPayment(reference);
      const s = data.data?.status;

      if (s === 'success') {
        setStatus('success');
        toast.success('Payment successful! Redirecting...');
        setTimeout(() => {
          router.push('/my-learning');
        }, 2000);
      } else if (s === 'pending') {
        setStatus('pending');
      } else {
        setStatus('failed');
        toast.error('Payment verification failed');
      }
    } catch (error) {
      console.error('Verification error:', error);
      setStatus('failed');
      toast.error('Failed to verify payment');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-[#E9FBF1] px-4">
      <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md w-full text-center">
        {status === 'verifying' && (
          <>
            <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-[#05B34D] mx-auto mb-4"></div>
            <h2 className="text-xl font-semibold mb-2">Verifying Payment</h2>
            <p className="text-[#6B7280]">Please wait while we confirm your payment...</p>
          </>
        )}

        {status === 'success' && (
          <>
            <div className="w-16 h-16 bg-[#05B34D] rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold mb-2">Payment Successful!</h2>
            <p className="text-[#6B7280]">Your purchase is complete. Redirecting to your courses...</p>
          </>
        )}

        {status === 'pending' && (
          <>
            <div className="w-16 h-16 bg-[#F2B91C] rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 8v4l3 3" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold mb-2">Payment Pending</h2>
            <p className="text-[#6B7280] mb-6">
              Your payment is still being confirmed. Refresh this page in a moment, or check My Learning —
              access unlocks as soon as confirmation lands.
            </p>
            <div className="flex gap-3">
              <Button onClick={() => { setStatus('verifying'); verifyPayment(); }} variant="outline" className="flex-1">
                Check Again
              </Button>
              <Button onClick={() => router.push('/my-learning')} className="flex-1">
                My Learning
              </Button>
            </div>
          </>
        )}

        {status === 'failed' && (
          <>
            <div className="w-16 h-16 bg-[#DC2626] rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold mb-2">Payment Failed</h2>
            <p className="text-[#6B7280] mb-6">Unable to verify your payment. Please try again.</p>
            <Button onClick={() => router.push('/browse')} className="w-full h-12">
              Back to Browse
            </Button>
          </>
        )}
      </div>
    </div>
  );
}

export default function PaymentCallbackPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center min-h-screen bg-[#E9FBF1]">
        <div className="animate-spin rounded-full h-16 w-16 border-4 border-[#05B34D] border-t-transparent"></div>
      </div>
    }>
      <PaymentCallbackContent />
    </Suspense>
  );
}

// لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ
