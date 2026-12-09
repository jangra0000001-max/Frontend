"use client"

import { useEffect, useTransition } from "react"
import { useRouter } from "next/navigation"

export default function PortalRefreshBar() {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  useEffect(() => {
    const poll = setInterval(() => {
      if (typeof document !== "undefined" && document.visibilityState === "hidden") return
      startTransition(() => {
        router.refresh()
      })
    }, 30_000)
    return () => clearInterval(poll)
  }, [router])

  const handleManualRefresh = () => {
    startTransition(() => {
      router.refresh()
    })
  }

  return (
    <button
      type="button"
      onClick={handleManualRefresh}
      disabled={isPending}
      title="Refresh Live Results"
      className="no-print fixed bottom-5 right-5 z-50 flex items-center gap-2 bg-black text-white font-bold text-xs sm:text-sm px-3.5 py-2 rounded-full border border-white/20 shadow-lg hover:scale-105 transition-transform disabled:opacity-60"
    >
      <span>Refresh</span>
      <span
        className={`w-7 h-7 rounded-full bg-[#2563eb] text-white flex items-center justify-center text-sm ${
          isPending ? "animate-spin" : ""
        }`}
        aria-hidden="true"
      >
        ↻
      </span>
    </button>
  )
}
