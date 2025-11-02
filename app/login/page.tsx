"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"

export default function LoginPage() {
  const [formData, setFormData] = useState({ username: "", password: "" })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")
    if (formData.username === "admin" && formData.password === "admin123") {
      localStorage.setItem("satta_auth_token", "authenticated")
      localStorage.setItem(
        "satta_user",
        JSON.stringify({ username: "admin", role: "admin" })
      )
      router.push("/admin")
    } else {
      setError("Invalid username or password")
    }

    setIsLoading(false)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-black via-zinc-900 to-black px-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-extrabold text-yellow-400 drop-shadow">
            A7 SATTA ADMIN
          </h1>
          <p className="text-yellow-200 mt-2">Login to access admin panel</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-2xl border-4 border-yellow-400 p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Username */}
            <div>
              <label
                htmlFor="username"
                className="block text-sm font-semibold text-gray-800 mb-2"
              >
                👤 Username
              </label>
              <input
                type="text"
                id="username"
                name="username"
                value={formData.username}
                onChange={(e) =>
                  setFormData({ ...formData, username: e.target.value })
                }
                required
                placeholder="Enter your username"
                className="w-full px-4 py-3 rounded-lg border-2 border-gray-300 focus:border-yellow-400 outline-none transition"
              />
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="password"
                className="block text-sm font-semibold text-gray-800 mb-2"
              >
                🔒 Password
              </label>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
                required
                placeholder="Enter your password"
                className="w-full px-4 py-3 rounded-lg border-2 border-gray-300 focus:border-yellow-400 outline-none transition"
              />
            </div>

            {/* Error */}
            {error && (
              <div className="bg-red-100 border border-red-400 text-red-600 px-4 py-3 rounded-lg text-sm text-center">
                ⚠️ {error}
              </div>
            )}

            {/* Button */}
            <button
              type="submit"
              disabled={isLoading}
              className={`w-full py-3 rounded-lg font-bold text-lg transition ${
                isLoading
                  ? "bg-gray-400 cursor-not-allowed text-gray-100"
                  : "bg-black text-yellow-400 hover:bg-gray-800"
              }`}
            >
              {isLoading ? "🔄 Logging in..." : "🚀 LOGIN TO ADMIN"}
            </button>
          </form>

          {/* Demo credentials */}
          <div className="mt-6 bg-gray-100 border border-gray-300 rounded-lg p-4">
            <h4 className="text-sm font-bold text-gray-700 mb-2">
              🔑 Demo Credentials:
            </h4>
            <p className="text-xs text-gray-600">
              <strong>Username:</strong> admin
            </p>
            <p className="text-xs text-gray-600">
              <strong>Password:</strong> admin123
            </p>
          </div>
        </div>

        {/* Back to Home */}
        <div className="text-center mt-6">
          <a
            href="/"
            className="text-yellow-400 hover:underline font-bold text-sm"
          >
            ← Back to Home
          </a>
        </div>
      </div>
    </div>
  )
}
