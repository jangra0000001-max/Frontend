"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { apiUrl } from "@/lib/api-url"
import {
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  ShieldCheck,
  User,
} from "lucide-react"

export default function LoginPage() {
  const [formData, setFormData] = useState({ username: "", password: "" })
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    const username = formData.username.trim()
    const password = formData.password

    if (!username || username.length < 2) {
      setError("Please enter a valid username.")
      return
    }
    if (!password || password.length < 4) {
      setError("Please enter your password.")
      return
    }

    try {
      setIsLoading(true)
      const response = await fetch(apiUrl("/api/auth/login"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      })
      const result = await response.json()

      if (response.ok && result.success && result.data?.token) {
        localStorage.setItem("satta_auth_token", result.data.token)
        localStorage.setItem(
          "satta_user",
          JSON.stringify(result.data.user || { username, role: "admin" })
        )
        router.push("/admin")
      } else {
        setError(result.error || "Invalid username or password")
      }
    } catch {
      setError("Unable to reach authentication server. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#080a0e] text-white overflow-x-clip">
      {/* Compact Top Bar matching Portal Brand */}
      <header className="w-full bg-black border-b-2 border-[#ffd800]">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2">
            <span className="bg-[#ffd800] text-black font-black text-xs sm:text-sm px-2.5 py-1 rounded">
              A7SATTA
            </span>
            <span className="text-xs sm:text-sm font-bold text-gray-200 tracking-wide">
              OFFICIAL PORTAL
            </span>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 bg-[#ffd800] hover:bg-[#ffe14d] text-black font-extrabold text-xs px-3.5 py-2 rounded-full transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Home</span>
          </Link>
        </div>
      </header>

      {/* Main Centered Auth Card */}
      <main className="flex-1 flex items-center justify-center px-3.5 py-8 sm:py-12">
        <div className="w-full max-w-md space-y-5">
          <div className="bg-white text-gray-900 rounded-2xl border-2 border-[#ffd800] shadow-2xl overflow-hidden">
            {/* Gold Header Strip inside Card */}
            <div className="bg-[#ffd800] text-black px-5 py-5 border-b border-black/15 flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-black text-[#ffd800] flex items-center justify-center shrink-0 shadow">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-lg sm:text-xl font-black uppercase tracking-wide leading-tight">
                  Admin Control Login
                </h1>
                <p className="text-xs font-bold text-black/75 mt-0.5">
                  Manage live results, charts, Khaiwals & settings
                </p>
              </div>
            </div>

            {/* Form Body */}
            <form onSubmit={handleSubmit} className="p-5 sm:p-7 space-y-4" noValidate>
              <div>
                <label
                  htmlFor="username"
                  className="block text-xs font-extrabold uppercase tracking-wide text-gray-700 mb-1.5"
                >
                  Administrator Username
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    id="username"
                    name="username"
                    autoComplete="username"
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    required
                    placeholder="Enter username"
                    className="w-full h-12 pl-10 pr-4 rounded-xl border-2 border-gray-300 focus:border-black bg-gray-50 focus:bg-white text-base sm:text-sm font-semibold text-gray-900 focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="block text-xs font-extrabold uppercase tracking-wide text-gray-700 mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={showPassword ? "text" : "password"}
                    id="password"
                    name="password"
                    autoComplete="current-password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    required
                    placeholder="Enter password"
                    className="w-full h-12 pl-10 pr-12 rounded-xl border-2 border-gray-300 focus:border-black bg-gray-50 focus:bg-white text-base sm:text-sm font-semibold text-gray-900 focus:outline-none transition-colors"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center rounded-lg text-gray-500 hover:text-black hover:bg-gray-200/70 transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="flex items-center gap-2 bg-red-50 border border-red-300 text-red-700 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full h-12 rounded-xl bg-black hover:bg-neutral-900 active:scale-[0.99] text-[#ffd800] font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 shadow-md transition-all disabled:opacity-60"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Signing in...</span>
                  </>
                ) : (
                  <span>Sign In to Admin Panel</span>
                )}
              </button>
            </form>

            {/* Bottom Strip */}
            <div className="bg-gray-50 border-t border-gray-200 px-5 py-3.5 flex items-center justify-between text-xs font-bold text-gray-600">
              <span>IST Protected Access</span>
              <Link href="/" className="text-black hover:underline inline-flex items-center gap-1">
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Public Results</span>
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
