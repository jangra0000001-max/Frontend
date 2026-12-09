"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { apiUrl } from "@/lib/api-url"

export default function LoginPage() {
  const [formData, setFormData] = useState({ username: "", password: "" })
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
        localStorage.setItem("satta_user", JSON.stringify(result.data.user || { username, role: "admin" }))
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
    <div className="min-h-screen flex items-center justify-center bg-black px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <h1 className="text-3xl font-extrabold text-[#ffd800] uppercase tracking-wide">
            Admin Portal Login
          </h1>
          <p className="text-gray-300 text-sm mt-1">Sign in with your administrator credentials</p>
        </div>

        <div className="bg-white rounded-lg border-2 border-[#ffd800] p-6 sm:p-8 shadow-xl">
          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <div>
              <label
                htmlFor="username"
                className="block text-sm font-bold text-black mb-1.5"
              >
                Username
              </label>
              <input
                type="text"
                id="username"
                name="username"
                autoComplete="username"
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                required
                placeholder="Enter administrator username"
                className="w-full px-3.5 py-2.5 rounded border border-[#333333] text-black focus:outline-none focus:ring-2 focus:ring-[#ffd800]"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-sm font-bold text-black mb-1.5"
              >
                Password
              </label>
              <input
                type="password"
                id="password"
                name="password"
                autoComplete="current-password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
                placeholder="Enter password"
                className="w-full px-3.5 py-2.5 rounded border border-[#333333] text-black focus:outline-none focus:ring-2 focus:ring-[#ffd800]"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="bg-red-50 border border-red-400 text-red-700 px-3.5 py-2.5 rounded text-sm font-semibold text-center"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 rounded bg-black text-[#ffd800] font-bold text-base hover:bg-neutral-900 transition-colors disabled:opacity-50"
            >
              {isLoading ? "Signing in..." : "Sign In to Admin Panel"}
            </button>
          </form>

          <div className="mt-5 text-center">
            <Link href="/" className="text-xs font-bold text-gray-600 hover:underline">
              ← Back to Public Portal
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
