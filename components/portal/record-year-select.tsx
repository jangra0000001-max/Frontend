"use client"

import { useRouter } from "next/navigation"

export default function RecordYearSelect({
  slug,
  selectedYear,
  years,
}: {
  slug: string
  selectedYear: number
  years: number[]
}) {
  const router = useRouter()

  return (
    <div className="flex justify-center items-center gap-3">
      <label htmlFor="year-select" className="text-sm font-bold text-black">
        Select Year:
      </label>
      <select
        id="year-select"
        value={selectedYear}
        onChange={(e) => router.push(`/record/${encodeURIComponent(slug)}?year=${e.target.value}`)}
        className="h-[42px] px-4 border border-[#ffd800] rounded bg-white text-black font-bold text-sm"
      >
        {years.map((y) => (
          <option key={y} value={y}>
            {y}
          </option>
        ))}
      </select>
    </div>
  )
}
