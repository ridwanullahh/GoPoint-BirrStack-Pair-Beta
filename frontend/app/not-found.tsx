// بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ

import Link from "next/link"

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#E9FBF1] flex items-center justify-center px-4">
      <div className="bg-white rounded-xl shadow-md p-10 text-center max-w-md">
        <p className="text-6xl font-bold text-[#05B34D] mb-4">404</p>
        <h1 className="text-xl font-bold text-[#181F25] mb-2">Page Not Found</h1>
        <p className="text-[#6B7280] mb-6">The page you are looking for does not exist or has moved.</p>
        <Link href="/landing" className="inline-block bg-[#05B34D] text-white font-semibold px-6 py-3 rounded-lg hover:bg-[#04A043] transition-colors">
          Back to Home
        </Link>
      </div>
    </div>
  )
}

// لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ
