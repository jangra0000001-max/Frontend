"use client"

import React from "react"

export interface InfoBlockItem {
  id: string
  title: string
  content: string
}

interface InformationalSectionProps {
  siteName?: string
  websiteIntroduction?: string
  infoBlocks?: InfoBlockItem[]
}

export default function InformationalSection({
  siteName = "A7SATTA",
  websiteIntroduction,
  infoBlocks = [],
}: InformationalSectionProps) {
  const brand = siteName.toUpperCase()

  const fallbackBlocks: InfoBlockItem[] = [
    {
      id: "default-1",
      title: `What is ${brand} ?`,
      content:
        websiteIntroduction ||
        `${brand} is an informational record-keeping platform dedicated to publishing timely, verified daily numerical records and organizing multi-year historical result charts in an accessible format.`,
    },
    {
      id: "default-2",
      title: "Read-Only Informational Commitment",
      content:
        "This platform operates strictly as a read-only informational archive. Leading zeros (00, 01, 09) are preserved accurately in Asia/Kolkata (IST) time.",
    },
  ]

  const blocks = infoBlocks.length > 0 ? infoBlocks : fallbackBlocks

  return (
    <section aria-label="Informational Overview" className="w-full bg-white py-4 px-2 sm:px-4">
      <div className="ref-container space-y-4">
        {blocks.map((block) => (
          <div key={block.id} className="border border-[#333333] bg-white">
            <h2 className="ref-gold-bar py-3 px-4 text-base sm:text-xl border-b border-[#333333]">
              {block.title}
            </h2>
            <div className="p-4 sm:p-6 text-[#212529] text-sm leading-relaxed whitespace-pre-line">
              {block.content}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
