"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { apiUrl } from "@/lib/api-url"
import { AlertCircle, ArrowLeft, Eye, EyeOff, Loader2, Lock, ShieldCheck, User } from "lucide-react"

export default function LoginPage() {
  const [formData, setFormData] = useState({ username: "", password: "" })
  const [touched, setTouched] = useState({ username: false, password: false })
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const router = useRouter()

  const trimmedUsername = formData.username.trim()
  const usernameError =
    touched.username && trimmedUsername.length < 2
      ? trimmedUsername.length === 0
        ? "Username is required."
        : "Username must be at least 2 characters."
      : ""
  const passwordError =
    touched.password && formData.password.length < 4
      ? formData.password.length === 0
        ? "Password is required."
        : "Password must be at least 4 characters."
      : ""

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setTouched({ username: true, password: true })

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
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-[#eef2f7] via-[#f8f9fc] to-[#fff8e6] text-slate-900 overflow-x-clip relative">
      {/* Soft ambient Apple-style top glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-80 bg-[radial-gradient(ellipse_at_top,rgba(255,216,0,0.22),transparent_68%)]"
      />

      {/* Frosted Top Bar */}
      <header className="sticky top-0 z-30 w-full bg-white/70 backdrop-blur-2xl border-b border-white/80 shadow-[0_1px_16px_rgba(15,23,42,0.06)]">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="bg-gradient-to-b from-[#ffe14d] to-[#ffd000] text-slate-950 font-black text-xs px-3 py-1 rounded-full shadow-sm border border-amber-400/70">
              A7SATTA
            </span>
            <span className="text-xs sm:text-sm font-bold text-slate-700 tracking-tight">
              Official Portal
            </span>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-black text-[#ffd800] font-bold text-xs px-3.5 py-2 rounded-full shadow-sm active:scale-95 transition-all"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Portal</span>
          </Link>
        </div>
      </header>

      {/* Main Centered Glassy Auth Card */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-3.5 py-8 sm:py-12">
        <div className="w-full max-w-md space-y-5">
          <div className="bg-white/80 backdrop-blur-2xl text-slate-900 rounded-3xl border border-white/90 ring-1 ring-slate-900/5 shadow-[0_16px_48px_rgb(15,23,42,0.08)] overflow-hidden">
            {/* Soft Gold Glass Header inside Card */}
            <div className="bg-gradient-to-b from-amber-100/70 to-amber-50/40 px-5 sm:px-6 py-5 border-b border-slate-200/60 flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-slate-900 text-[#ffd800] flex items-center justify-center shrink-0 shadow-sm">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-base sm:text-lg font-extrabold tracking-tight text-slate-900 leading-tight">
                  Admin Control Login
                </h1>
                <p className="text-xs font-medium text-slate-500 mt-0.5">
                  Manage live results, charts, Khaiwals & settings
                </p>
              </div>
            </div>

            {/* Form Body */}
            <form onSubmit={handleSubmit} className="p-5 sm:p-7 space-y-4" noValidate>
              <div>
                <label
                  htmlFor="username"
                  className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5"
                >
                  Administrator Username
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    id="username"
                    name="username"
                    autoComplete="username"
                    value={formData.username}
                    onChange={(e) => {
                      setFormData({ ...formData, username: e.target.value })
                      if (!touched.username) setTouched((t) => ({ ...t, username: true }))
                    }}
                    onBlur={() => setTouched((t) => ({ ...t, username: true }))}
                    aria-invalid={Boolean(usernameError)}
                    required
                    placeholder="Enter username"
                    className="w-full h-11 pl-10 pr-4 rounded-2xl border border-slate-200 bg-white/85 focus:bg-white focus:border-slate-900 focus:ring-4 focus:ring-amber-300/30 text-base sm:text-sm font-semibold text-slate-900 focus:outline-none transition-all"
                  />
                </div>
                {usernameError && (
                  <p role="alert" className="mt-1 text-xs font-semibold text-rose-600">
                    {usernameError}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={showPassword ? "text" : "password"}
                    id="password"
                    name="password"
                    autoComplete="current-password"
                    value={formData.password}
                    onChange={(e) => {
                      setFormData({ ...formData, password: e.target.value })
                      if (!touched.password) setTouched((t) => ({ ...t, password: true }))
                    }}
                    onBlur={() => setTouched((t) => ({ ...t, password: true }))}
                    aria-invalid={Boolean(passwordError)}
                    required
                    placeholder="Enter password"
                    className="w-full h-11 pl-10 pr-12 rounded-2xl border border-slate-200 bg-white/85 focus:bg-white focus:border-slate-900 focus:ring-4 focus:ring-amber-300/30 text-base sm:text-sm font-semibold text-slate-900 focus:outline-none transition-all"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-full text-slate-400 hover:text-slate-900 hover:bg-slate-100 active:scale-95 transition-all"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {passwordError && (
                  <p role="alert" className="mt-1 text-xs font-semibold text-rose-600">
                    {passwordError}
                  </p>
                )}
              </div>

              {error && (
                <div
                  role="alert"
                  className="flex items-center gap-2 bg-rose-50/90 border border-rose-200 text-rose-700 px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full h-11 rounded-full bg-gradient-to-b from-[#ffe14d] to-[#ffd000] hover:brightness-95 active:scale-[0.98] text-slate-950 border border-amber-400/80 font-extrabold text-sm flex items-center justify-center gap-2 shadow-sm transition-all disabled:opacity-60"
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
            <div className="bg-slate-50/75 border-t border-slate-200/60 px-5 sm:px-6 py-3.5 flex items-center justify-between text-xs font-bold text-slate-500">
              <span>IST Protected Access</span>
              <Link
                href="/"
                className="text-slate-900 hover:underline inline-flex items-center gap-1"
              >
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
