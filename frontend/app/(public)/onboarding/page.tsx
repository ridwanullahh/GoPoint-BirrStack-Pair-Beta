// بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ

"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Api, isLoggedIn } from "@/src/lib/api-fleet"
import toast from "react-hot-toast"

const academicLevels = ["High School", "100 Level", "200 Level", "300 Level", "400 Level", "500 Level", "Postgraduate"]

const fieldsOfStudy = [
  "Engineering",
  "Medicine",
  "Sciences",
  "Arts & Humanities",
  "Social Sciences",
  "Business & Management",
  "Law",
  "Education",
  "Computer Science",
  "Other",
]

export default function OnboardingPage() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [academicLevel, setAcademicLevel] = useState("")
  const [fieldOfStudy, setFieldOfStudy] = useState("")
  const [userName, setUserName] = useState("")

  // Client-side auth gate (middleware replacement for the static export).
  useEffect(() => {
    if (!isLoggedIn()) {
      router.replace("/login?redirect=%2Fonboarding")
      return
    }
    // PUT /api/user/profile requires the name field — prefetch it.
    Api.me()
      .then((data) => setUserName(data.data?.user?.name || ""))
      .catch(() => { /* handled on save */ })
  }, [router])

  const handleComplete = async () => {
    if (!academicLevel || !fieldOfStudy) {
      toast.error("Please select both options")
      return
    }

    setLoading(true)

    try {
      await Api.updateProfile({
        name: userName || "Student",
        academicLevel,
        fieldOfStudy,
      })
      toast.success("Profile updated!")
      router.push("/dashboard")
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "An error occurred")
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#E9FBF1] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-2xl">
        {/* Progress */}
        <div className="mb-8">
          <div className="flex items-center justify-center gap-2">
            <div className={`w-12 h-2 rounded-full ${step >= 1 ? "bg-[#05B34D]" : "bg-[#E5E7EB]"}`} />
            <div className={`w-12 h-2 rounded-full ${step >= 2 ? "bg-[#05B34D]" : "bg-[#E5E7EB]"}`} />
          </div>
          <p className="text-center mt-4 text-sm text-[#6B7280]">Step {step} of 2</p>
        </div>

        {/* Step 1: Academic Level */}
        {step === 1 && (
          <div className="bg-white rounded-xl shadow-md p-8 animate-fadeIn">
            <h2 className="text-2xl font-bold text-[#181F25] mb-2 text-center">What's your academic level?</h2>
            <p className="text-[#6B7280] text-center mb-8">This helps us personalize your experience</p>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {academicLevels.map((level) => (
                <button
                  key={level}
                  onClick={() => setAcademicLevel(level)}
                  className={`p-4 rounded-lg border-2 transition-all hover:scale-105 active:scale-95 ${
                    academicLevel === level
                      ? "border-[#05B34D] bg-[#E9FBF1] text-[#05B34D] font-semibold"
                      : "border-[#E5E7EB] hover:border-[#05B34D]"
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>

            <Button size="lg" className="w-full mt-8" onClick={() => setStep(2)} disabled={!academicLevel}>
              Continue
            </Button>
          </div>
        )}

        {/* Step 2: Field of Study */}
        {step === 2 && (
          <div className="bg-white rounded-xl shadow-md p-8 animate-fadeIn">
            <button onClick={() => setStep(1)} className="text-[#6B7280] hover:text-[#181F25] mb-4">
              ← Back
            </button>

            <h2 className="text-2xl font-bold text-[#181F25] mb-2 text-center">What's your field of study?</h2>
            <p className="text-[#6B7280] text-center mb-8">We'll recommend relevant courses</p>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {fieldsOfStudy.map((field) => (
                <button
                  key={field}
                  onClick={() => setFieldOfStudy(field)}
                  className={`p-4 rounded-lg border-2 transition-all hover:scale-105 active:scale-95 ${
                    fieldOfStudy === field
                      ? "border-[#05B34D] bg-[#E9FBF1] text-[#05B34D] font-semibold"
                      : "border-[#E5E7EB] hover:border-[#05B34D]"
                  }`}
                >
                  {field}
                </button>
              ))}
            </div>

            <Button
              size="lg"
              className="w-full mt-8"
              onClick={handleComplete}
              loading={loading}
              disabled={!fieldOfStudy}
            >
              Complete Setup
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}

// لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ
