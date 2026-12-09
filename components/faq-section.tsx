"use client"

import React, { useState, useEffect } from "react"
import { apiUrl } from "@/lib/api-url"

interface FaqItem {
  id?: string
  _id?: string
  question: string
  answer: string
}

export default function FaqSection({ initialFaqs }: { initialFaqs?: FaqItem[] }) {
  const [faqs, setFaqs] = useState<FaqItem[]>(initialFaqs || [])
  const [openIndex, setOpenIndex] = useState<number | null>(0)
  const [loading, setLoading] = useState(!initialFaqs)

  useEffect(() => {
    if (initialFaqs) {
      setFaqs(initialFaqs)
      setLoading(false)
      return
    }
    let active = true
    fetch(apiUrl("/api/faqs"))
      .then((res) => res.json())
      .then((json) => {
        if (active && json.success && Array.isArray(json.data)) {
          setFaqs(json.data)
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [initialFaqs])

  return (
    <section aria-label="Frequently Asked Questions" className="w-full bg-white py-4 px-2 sm:px-4">
      <div className="ref-container">
        <h2 className="ref-gold-bar border border-[#333333] py-3.5 px-4 text-lg sm:text-xl uppercase tracking-wide mb-4">
          FREQUENTLY ASKED QUESTIONS
        </h2>

        {loading ? (
          <div className="text-center py-6 text-sm text-gray-600">Loading FAQs...</div>
        ) : faqs.length === 0 ? (
          <div className="text-center py-6 text-sm text-gray-600">No FAQs available.</div>
        ) : (
          <div className="space-y-2.5 max-w-4xl mx-auto">
            {faqs.map((faq, idx) => {
              const isOpen = openIndex === idx
              return (
                <div
                  key={faq.id || faq._id || idx}
                  className="border border-[#333333] rounded-md overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="w-full bg-black text-white px-4 py-3.5 text-left font-bold text-sm sm:text-base flex items-center justify-between gap-3 hover:bg-neutral-900 transition-colors"
                  >
                    <span>{faq.question}</span>
                    <span className="text-[#ffd800] text-lg shrink-0">{isOpen ? "−" : "+"}</span>
                  </button>
                  {isOpen && (
                    <div className="bg-[#fffbeb] text-[#212529] px-4 py-3 text-sm leading-relaxed border-t border-[#333333]">
                      {faq.answer}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
