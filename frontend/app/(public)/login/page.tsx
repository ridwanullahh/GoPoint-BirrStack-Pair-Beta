// بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ

"use client"

import type React from "react"

import { useState, Suspense, useEffect } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Api, getToken, isLoggedIn } from "@/src/lib/api-fleet"
import toast from "react-hot-toast"

function LoginContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirectTo = searchParams.get("redirect") || "/dashboard"
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  })
  const [errors, setErrors] = useState<Record<string, string>>({})

  // Client-side auth gate: signed-in users skip the auth pages (middleware
  // replacement for the static export).
  useEffect(() => {
    if (isLoggedIn()) router.replace("/dashboard")
  }, [router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrors({})
    setLoading(true)

    try {
      const data = await Api.login(formData.email, formData.password)
      const token = data.data?.token
      if (!token) throw new Error("Login did not return a token")
      try { localStorage.setItem('gopoint_token', token) } catch { /* private mode */ }
      toast.success("Login successful!")
      router.push(redirectTo)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "An error occurred. Please try again.")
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
          <h1 className="mt-4 text-2xl font-bold text-[#181F25]">Welcome Back</h1>
          <p className="mt-2 text-[#6B7280]">Sign in to continue learning</p>
        </div>

        {/* Form */}
        <div className="bg-white rounded-xl shadow-md p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <Input
              label="Email"
              type="email"
              placeholder="ahmed@example.com"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              error={errors.email}
              required
            />

            <Input
              label="Password"
              type="password"
              placeholder="Enter your password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              error={errors.password}
              required
            />

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center text-[#6B7280]">
                <input type="checkbox" className="mr-2 w-4 h-4 text-[#05B34D] rounded" defaultChecked />
                Remember me
              </label>
              <Link href="/forgot-password" className="text-[#05B34D] hover:underline">
                Forgot password?
              </Link>
            </div>

            <Button type="submit" size="lg" className="w-full" loading={loading}>
              Sign In
            </Button>
          </form>

          <div className="mt-6 text-center text-sm text-[#6B7280]">
            Don't have an account?{" "}
            <Link href="/register" className="text-[#05B34D] font-semibold hover:underline">
              Sign up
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

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#E9FBF1] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-[#05B34D] border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <LoginContent />
    </Suspense>
  )
}

// لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ
