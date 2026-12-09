"use client"

import React from "react"
import Link from "next/link"
import WaitingBadge from "@/components/waiting-badge"
import { isScheduledTimePassedIST, normalizeResultValue } from "@/lib/timezone"
import { toSlug } from "@/lib/validation"

export interface ResultTableRow {
  id?: string
  name: string
  slug?: string
  time: string | null
  yesterdayResult: string | null
  todayResult: string | null
  date?: string
  isEmpty?: boolean
}

interface ResultTableProps {
  title?: string
  rows: ResultTableRow[]
  emptyMessage?: string
}

export default function ResultTable({
  title,
  rows,
  emptyMessage = "No records scheduled in this section yet.",
}: ResultTableProps) {
  if (!rows || rows.length === 0) {
    return (
      <div className="my-4 border border-[#333333] bg-white p-6 text-center text-gray-600 text-sm">
        {emptyMessage}
      </div>
    )
  }

  return (
    <div className="my-4">
      {title ? (
        <h2 className="ref-gold-bar border border-[#333333] border-b-0 py-3 px-4 text-lg sm:text-xl uppercase tracking-wide">
          {title}
        </h2>
      ) : null}
      <div className="w-full overflow-x-auto">
        <table className="ref-table w-full bg-white">
          <thead>
            <tr className="bg-black text-white text-xs sm:text-sm font-bold">
              <th className="py-2.5 px-2 sm:px-4 w-[40%]">सट्टा का नाम</th>
              <th className="py-2.5 px-2 sm:px-4 w-[30%]">कल आया था</th>
              <th className="py-2.5 px-2 sm:px-4 w-[30%]">आज का रिज़ल्ट</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, idx) => {
              const slug = row.slug || toSlug(row.name)
              const yesterdayDisplay = normalizeResultValue(row.yesterdayResult)
              const todayNormalized = normalizeResultValue(row.todayResult)
              const timePassed = isScheduledTimePassedIST(row.time, row.date)

              let todayContent: React.ReactNode
              if (todayNormalized && timePassed) {
                todayContent = (
                  <span className="text-black font-bold text-xl sm:text-[22px]">
                    {todayNormalized}
                  </span>
                )
              } else if (row.isEmpty && timePassed && !todayNormalized) {
                todayContent = (
                  <span
                    className="text-gray-700 font-bold text-sm sm:text-base"
                    title="Result unavailable"
                  >
                    --
                  </span>
                )
              } else {
                todayContent = <WaitingBadge size="md" />
              }

              return (
                <tr key={row.id || `${row.name}-${idx}`} className="h-[78px] sm:h-[80px]">
                  <td className="bg-[#ffd800] text-black px-2 sm:px-4 py-2 font-bold">
                    <Link
                      href={`/record/${slug}`}
                      className="block uppercase text-sm sm:text-base font-extrabold text-black hover:underline"
                    >
                      {row.name}
                    </Link>
                    <div className="text-xs font-bold text-black/80 mt-0.5">
                      {row.time || "Scheduled"}
                    </div>
                    <Link
                      href={`/record/${slug}`}
                      className="inline-block text-[11px] font-semibold text-blue-900 hover:underline mt-0.5"
                    >
                      Record Chart
                    </Link>
                  </td>
                  <td className="bg-white text-black font-bold text-xl sm:text-[22px] px-2 py-2">
                    {yesterdayDisplay ?? (
                      <span className="text-gray-500 text-base font-semibold">--</span>
                    )}
                  </td>
                  <td
                    className={`${
                      todayNormalized && timePassed ? "bg-[#ffd800]" : "bg-white"
                    } text-black font-bold text-xl sm:text-[22px] px-2 py-2`}
                  >
                    {todayContent}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
