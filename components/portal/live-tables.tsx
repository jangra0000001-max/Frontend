"use client"

import { memo } from "react"
import Link from "next/link"
import WaitingBadge from "@/components/waiting-badge"
import { PortalGameItem } from "./hero-and-banner"

interface LiveTablesProps {
  table1: PortalGameItem[]
  table2: PortalGameItem[]
}

function ResultMatrixTable({ rows, ariaLabel }: { rows: PortalGameItem[]; ariaLabel: string }) {
  if (rows.length === 0) return null

  return (
    <div className="w-full overflow-x-auto border border-[#333333] bg-white">
      <table aria-label={ariaLabel} className="w-full border-collapse text-center">
        <thead>
          <tr className="bg-black text-white text-xs sm:text-sm font-bold">
            <th className="w-[42%] py-2.5 px-3 border-r border-neutral-700">सट्टा का नाम</th>
            <th className="w-[29%] py-2.5 px-3 border-r border-neutral-700">कल आया था</th>
            <th className="w-[29%] py-2.5 px-3">आज का रिज़ल्ट</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className="border-t border-[#333333]">
              <td className="bg-[#ffd800] py-2.5 px-3 border-r border-[#333333]">
                <Link
                  href={`/record/${row.slug}`}
                  className="font-extrabold text-xs sm:text-sm uppercase text-black hover:underline block"
                >
                  {row.name}
                </Link>
                <div className="text-[11px] sm:text-xs font-bold text-black/80 mt-0.5">
                  {row.time_display}
                </div>
              </td>
              <td className="bg-white py-2.5 px-3 border-r border-[#333333] font-extrabold text-base sm:text-lg text-black">
                {row.yesterday_result ?? "--"}
              </td>
              <td className="bg-white py-2.5 px-3 font-extrabold text-base sm:text-lg text-black">
                {row.today_result ? (
                  <span>{row.today_result}</span>
                ) : (
                  <div className="flex justify-center">
                    <WaitingBadge label="WAIT" size="sm" />
                  </div>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function LiveTables({ table1, table2 }: LiveTablesProps) {
  return (
    <section aria-label="Live Results Tables" className="w-full px-2 sm:px-4 space-y-5">
      <div className="ref-container space-y-5">
        <ResultMatrixTable rows={table1} ariaLabel="Primary Result Table" />
        <ResultMatrixTable rows={table2} ariaLabel="Secondary Result Table" />
      </div>
    </section>
  )
}

export default memo(LiveTables)
