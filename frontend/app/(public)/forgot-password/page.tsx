// بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ

"use client"

import type React from "react"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from 'next/navigation'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Api } from "@/src/lib/api-fleet"
import toast from "react-hot-toast"

export default function ForgotPasswordPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [email, setEmail] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      // The backend ALWAYS returns success (no account enumeration).
      const data = await Api.forgotPassword(email)
      setSent(true)
      toast.success(data.message || "If the email exists, a reset code has been sent")
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "An error occurred")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#E9FBF1] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center">
            <div className="w-12 h-12 bg-[#05B34D] rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-2xl">P</span>
            </div>
          </div>
          <h1 className="mt-4 text-2xl font-bold text-[#181F25]">Reset Your Password</h1>
          <p className="mt-2 text-[#6B7280]">We'll send a reset code to your email</p>
        </div>

        {/* Form */}
        <div className="bg-white rounded-xl shadow-md p-8">
          {sent ? (
            <div className="text-center space-y-4">
              <p className="text-lg font-semibold text-[#181F25]">Check your inbox</p>
              <p className="text-sm text-[#6B7280]">
                If <span className="font-medium">{email}</span> is registered, a reset code has been sent.
                Enter the code on the next screen to choose a new password.
              </p>
              <Button size="lg" className="w-full" onClick={() => router.push(`/reset-password?email=${encodeURIComponent(email)}`)}>
                Enter Reset Code
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <Input
                label="Email"
                type="email"
                placeholder="ahmed@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              <Button type="submit" size="lg" className="w-full" loading={loading}>
                Send Reset Code
              </Button>
            </form>
          )}

          <div className="mt-6 text-center text-sm text-[#6B7280]">
            Remembered it?{" "}
            <Link href="/login" className="text-[#05B34D] font-semibold hover:underline">
              Sign in
            </Link>
          </div>
        </div>

        <div className="mt-6 text-center">
          <Link href="/landing" className="text-[#6B7280] hover:text-[#181F25] text-sm">
            ← Back to home
          </Link>
        </div>
      </div>
    </div>
  )
}

// لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ
