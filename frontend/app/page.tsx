// بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ

"use client"

import { useEffect } from "react"

// Static export has no server-side redirect() — the entry page forwards the
// browser client-side to the landing shell.
export default function HomePage() {
  useEffect(() => {
    window.location.replace("/landing/")
  }, [])

  return (
    <div className="min-h-screen bg-[#E9FBF1] flex items-center justify-center">
      <a href="/landing/" className="text-[#05B34D] font-semibold hover:underline">
        Continue to Points →
      </a>
    </div>
  )
}

// لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ
