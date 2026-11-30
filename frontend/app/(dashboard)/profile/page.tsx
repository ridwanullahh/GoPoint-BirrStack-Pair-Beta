// بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ

"use client"

import { useState, useEffect } from "react"
import { useRouter } from 'next/navigation'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Award, Clock, Flame, BookOpen, Settings, LogOut, UserIcon, KeyRound } from 'lucide-react'
import { Api, isLoggedIn, setToken, type GpUser, type UserStreak, type UserStats } from "@/src/lib/api-fleet"
import toast from "react-hot-toast"
import { formatDate } from "@/lib/utils"

export default function ProfilePage() {
  const router = useRouter()
  const [user, setUser] = useState<GpUser | null>(null)
  const [streak, setStreak] = useState<UserStreak | null>(null)
  const [stats, setStats] = useState<UserStats>({
    totalMinicourses: 0,
    completedMinicourses: 0,
    totalStudyTime: 0,
    certificates: 0,
  })
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    academicLevel: "",
    fieldOfStudy: "",
  })
  const [pwForm, setPwForm] = useState({ currentPassword: "", newPassword: "" })
  const [changingPw, setChangingPw] = useState(false)

  useEffect(() => {
    if (!isLoggedIn()) {
      router.replace("/login?redirect=%2Fprofile")
      return
    }
    fetchProfileData()
  }, [router])

  const fetchProfileData = async () => {
    try {
      const [userData, streakData, statsData] = await Promise.all([
        Api.me(),
        Api.streak().catch(() => null),
        Api.stats().catch(() => null),
      ])

      const u = userData.data?.user || null
      setUser(u)
      if (u) {
        setFormData({
          name: u.name || "",
          academicLevel: u.academicLevel || "",
          fieldOfStudy: u.fieldOfStudy || "",
        })
      }

      if (streakData?.data) setStreak(streakData.data)
      if (statsData?.data) setStats(statsData.data)
    } catch (error) {
      console.error("Failed to fetch profile:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      // The profile endpoint requires the name field alongside level/field.
      const data = await Api.updateProfile({
        name: formData.name || user?.name || "Student",
        academicLevel: formData.academicLevel,
        fieldOfStudy: formData.fieldOfStudy,
      })
      if (data.data?.user) setUser({ ...(user || {}), ...data.data.user })
      toast.success("Profile updated successfully")
      setEditing(false)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to update profile")
    } finally {
      setSaving(false)
    }
  }

  const handleChangePassword = async () => {
    if (!pwForm.currentPassword || !pwForm.newPassword) {
      toast.error("Enter both current and new password")
      return
    }
    setChangingPw(true)
    try {
      await Api.changePassword(pwForm.currentPassword, pwForm.newPassword)
      toast.success("Password changed successfully")
      setPwForm({ currentPassword: "", newPassword: "" })
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to change password")
    } finally {
      setChangingPw(false)
    }
  }

  const handleLogout = async () => {
    try {
      await Api.logout().catch(() => { /* server-side session clear is best effort */ })
    } finally {
      setToken(null)
      toast.success("Logged out successfully")
      router.push("/landing")
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#E9FBF1] flex items-center justify-center">
        <div className="animate-spin w-12 h-12 border-4 border-[#05B34D] border-t-transparent rounded-full" />
      </div>
    )
  }

  const completed = stats.completedMinicourses ?? stats.completed ?? 0
  const owned = stats.totalMinicourses ?? stats.owned ?? 0

  return (
    <div className="min-h-screen bg-[#E9FBF1] pb-24">
      {/* Header */}
      <header className="bg-white border-b border-[#E5E7EB] px-4 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <h1 className="text-xl font-bold text-[#181F25]">Profile</h1>
          <Button variant="ghost" size="sm" onClick={handleLogout}>
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
        {/* Profile Card */}
        <div className="bg-white rounded-xl shadow-md p-8">
          <div className="flex items-center mb-6">
            <div className="w-20 h-20 bg-[#05B34D] rounded-full flex items-center justify-center text-white text-2xl font-bold mr-4">
              {user?.name?.charAt(0).toUpperCase() || "U"}
            </div>
            <div>
              <h2 className="text-2xl font-bold text-[#181F25]">
                {editing ? "Edit Profile" : `السلام عليكم ${user?.name?.split(" ")[0] || "Student"}`}
              </h2>
              <p className="text-[#6B7280]">{user?.email}</p>
            </div>
          </div>

          {editing ? (
            <div className="space-y-4">
              <Input
                label="Full Name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Abdullah Rahman"
              />

              <div>
                <label className="block text-sm font-medium text-[#181F25] mb-2">Academic Level</label>
                <select
                  value={formData.academicLevel}
                  onChange={(e) => setFormData({ ...formData, academicLevel: e.target.value })}
                  className="w-full h-[50px] px-4 bg-white border-2 border-[#E5E7EB] rounded-lg"
                >
                  <option value="">Select level</option>
                  <option value="High School">High School</option>
                  <option value="100 Level">100 Level</option>
                  <option value="200 Level">200 Level</option>
                  <option value="300 Level">300 Level</option>
                  <option value="400 Level">400 Level</option>
                  <option value="500 Level">500 Level</option>
                  <option value="Postgraduate">Postgraduate</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#181F25] mb-2">Field of Study</label>
                <select
                  value={formData.fieldOfStudy}
                  onChange={(e) => setFormData({ ...formData, fieldOfStudy: e.target.value })}
                  className="w-full h-[50px] px-4 bg-white border-2 border-[#E5E7EB] rounded-lg"
                >
                  <option value="">Select field</option>
                  <option value="Engineering">Engineering</option>
                  <option value="Medicine">Medicine</option>
                  <option value="Sciences">Sciences</option>
                  <option value="Arts & Humanities">Arts & Humanities</option>
                  <option value="Social Sciences">Social Sciences</option>
                  <option value="Business & Management">Business & Management</option>
                  <option value="Computer Science">Computer Science</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="flex gap-3 pt-4">
                <Button onClick={handleSave} className="flex-1" loading={saving}>Save Changes</Button>
                <Button variant="outline" onClick={() => setEditing(false)} className="flex-1">Cancel</Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <p className="text-sm text-[#6B7280] mb-1">Academic Level</p>
                <p className="text-lg text-[#181F25] font-medium">{user?.academicLevel || "Not set"}</p>
              </div>
              <div>
                <p className="text-sm text-[#6B7280] mb-1">Field of Study</p>
                <p className="text-lg text-[#181F25] font-medium">{user?.fieldOfStudy || "Not set"}</p>
              </div>
              <div>
                <p className="text-sm text-[#6B7280] mb-1">Member Since</p>
                <p className="text-lg text-[#181F25] font-medium">{user?.createdAt ? formatDate(user.createdAt) : "N/A"}</p>
              </div>
              <Button onClick={() => setEditing(true)} size="lg" className="w-full mt-4">
                <Settings className="w-5 h-5 mr-2" />
                Edit Profile
              </Button>
            </div>
          )}
        </div>

        {/* Change Password */}
        <div className="bg-white rounded-xl shadow-md p-8">
          <h3 className="text-lg font-bold text-[#181F25] mb-4 flex items-center">
            <KeyRound className="w-5 h-5 mr-2 text-[#05B34D]" />
            Change Password
          </h3>
          <div className="space-y-4">
            <Input
              label="Current Password"
              type="password"
              value={pwForm.currentPassword}
              onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
            />
            <Input
              label="New Password"
              type="password"
              value={pwForm.newPassword}
              onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
            />
            <Button onClick={handleChangePassword} className="w-full" loading={changingPw}>
              Update Password
            </Button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between mb-2">
              <Flame className="w-8 h-8 text-[#F2B91C]" />
              <span className="text-3xl font-bold text-[#181F25]">{streak?.currentStreak || 0}</span>
            </div>
            <p className="text-sm text-[#6B7280]">Day Streak</p>
            <p className="text-xs text-[#9CA3AF] mt-1">Longest: {streak?.longestStreak || 0} days</p>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between mb-2">
              <BookOpen className="w-8 h-8 text-[#05B34D]" />
              <span className="text-3xl font-bold text-[#181F25]">{completed}</span>
            </div>
            <p className="text-sm text-[#6B7280]">Completed</p>
            <p className="text-xs text-[#9CA3AF] mt-1">Total: {owned}</p>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between mb-2">
              <Clock className="w-8 h-8 text-[#6366F1]" />
              <span className="text-3xl font-bold text-[#181F25]">{Math.floor((stats.totalStudyTime || 0) / 60)}</span>
            </div>
            <p className="text-sm text-[#6B7280]">Hours Studied</p>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between mb-2">
              <Award className="w-8 h-8 text-[#F2B91C]" />
              <span className="text-3xl font-bold text-[#181F25]">{stats.certificates || 0}</span>
            </div>
            <p className="text-sm text-[#6B7280]">Certificates</p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-lg font-bold text-[#181F25] mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <Button variant="outline" className="w-full justify-start" onClick={() => router.push("/certificates")}>
              <Award className="w-5 h-5 mr-3" />
              View Certificates
            </Button>
            <Button variant="outline" className="w-full justify-start" onClick={() => router.push("/bookmarks")}>
              <BookOpen className="w-5 h-5 mr-3" />
              My Bookmarks
            </Button>
            <Button variant="outline" className="w-full justify-start" onClick={() => router.push("/notes")}>
              <UserIcon className="w-5 h-5 mr-3" />
              My Notes
            </Button>
            {user?.role === 'admin' || user?.role === 'super_admin' ? (
              <Button variant="outline" className="w-full justify-start" onClick={() => router.push("/admin")}>
                <Settings className="w-5 h-5 mr-3" />
                Admin Panel
              </Button>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  )
}

// لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ
