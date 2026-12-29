"use client"

import { KhaiwalCardRow } from "@/lib/types"

interface NoticesAndKhaiwalsProps {
  whatsappPromoText?: string
  whatsappChannelUrl?: string
  notice1?: string
  notice1Url?: string
  notice2?: string
  notice2Url?: string
  khaiwalCards: KhaiwalCardRow[]
}

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current shrink-0" aria-hidden="true">
      <path d="M12.03 2a9.97 9.97 0 0 0-8.6 15.02L2 22l5.12-1.35A9.97 9.97 0 1 0 12.03 2zm5.79 14.12c-.24.68-1.41 1.3-1.95 1.38-.5.08-1.13.11-1.82-.11-.42-.13-.96-.31-1.65-.61-2.9-1.26-4.79-4.18-4.94-4.38-.14-.19-1.18-1.57-1.18-3 0-1.43.75-2.13 1.01-2.42.26-.29.58-.36.77-.36h.56c.18 0 .42-.07.66.5.24.58.83 2.02.9 2.16.07.15.12.32.02.51-.09.19-.14.31-.29.48-.14.17-.3.38-.43.51-.14.14-.29.3-.13.59.17.29.74 1.22 1.59 1.98 1.09.97 2.01 1.27 2.3 1.42.29.14.46.12.63-.07.17-.19.72-.84.91-1.13.19-.29.38-.24.65-.14.27.1 1.69.8 1.98.94.29.14.48.22.55.34.07.12.07.69-.17 1.37z" />
    </svg>
  )
}

export default function NoticesAndKhaiwals({
  whatsappPromoText,
  whatsappChannelUrl,
  notice1,
  notice1Url,
  notice2,
  notice2Url,
  khaiwalCards,
}: NoticesAndKhaiwalsProps) {
  return (
    <div className="w-full space-y-2.5 px-2 sm:px-4">
      <div className="ref-container space-y-2.5">
        {/* WhatsApp Channel Strip */}
        {(whatsappPromoText || whatsappChannelUrl) && (
          <div className="w-full bg-[#ffd800] border border-[#e5b800] rounded py-3 px-4 text-center space-y-2">
            {whatsappPromoText && (
              <div className="font-extrabold text-xs sm:text-sm text-black">
                {whatsappPromoText}
              </div>
            )}
            {whatsappChannelUrl && (
              <div>
                <a
                  href={whatsappChannelUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-[#16a34a] hover:bg-[#15803d] text-white font-bold text-xs sm:text-sm px-5 py-2 rounded-full shadow-sm transition-colors"
                >
                  <WhatsAppIcon />
                  <span>WhatsApp Click to chat</span>
                </a>
              </div>
            )}
          </div>
        )}

        {/* Highlight Notice 1 */}
        {notice1 && (
          <div className="w-full bg-[#ffd800] border border-[#e5b800] rounded py-2.5 px-4 text-center">
            {notice1Url ? (
              <a
                href={notice1Url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs sm:text-sm font-bold text-blue-800 hover:underline"
              >
                {notice1}
              </a>
            ) : (
              <span className="text-xs sm:text-sm font-bold text-blue-800">{notice1}</span>
            )}
          </div>
        )}

        {/* Highlight Notice 2 */}
        {notice2 && (
          <div className="w-full bg-[#ffd800] border border-[#e5b800] rounded py-2.5 px-4 text-center">
            {notice2Url ? (
              <a
                href={notice2Url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs sm:text-sm font-bold text-blue-800 hover:underline"
              >
                {notice2}
              </a>
            ) : (
              <span className="text-xs sm:text-sm font-bold text-blue-800">{notice2}</span>
            )}
          </div>
        )}

        {/* Dynamic Khaiwal Cards Grid */}
        {khaiwalCards.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
            {khaiwalCards.map((card) => {
              const crowns = "👑".repeat(Math.min(3, Math.max(1, card.crown_count || 2)))
              const timings = Array.isArray(card.timings) ? card.timings : []
              const rates = Array.isArray(card.rates)
                ? card.rates.filter((r) => (r?.label || "").trim() || (r?.value || "").trim())
                : []
              return (
                <div
                  key={card.id}
                  className="bg-gradient-to-b from-[#fef08a] to-[#fef9c3] border-2 border-dashed border-red-500 rounded-xl p-4 text-center flex flex-col justify-between gap-2.5 shadow-sm"
                >
                  <div className="space-y-1.5">
                    {card.header_tag && (
                      <div className="text-xs font-bold text-gray-900">{card.header_tag}</div>
                    )}
                    <div className="text-sm sm:text-base font-extrabold text-black tracking-wide">
                      {crowns} {card.name} {crowns}
                    </div>
                    <div className="pt-1 space-y-1 text-xs sm:text-[13px] font-bold text-gray-900">
                      {timings.map((row, idx) => (
                        <div key={idx} className="leading-snug">
                          ⏰ {row.label}{" "}
                          <span className="text-gray-600 font-normal">----------</span>{" "}
                          <span>{row.time}</span>
                        </div>
                      ))}
                    </div>
                    {rates.length > 0 && (
                      <div className="pt-2 space-y-0.5 text-xs sm:text-[13px] font-bold text-gray-900">
                        <div className="font-extrabold">
                          {(card.rate_list_title || "").trim() || "🤑 Rate list 💸"}
                        </div>
                        {rates.map((rate, idx) => {
                          const label = (rate.label || "").trim()
                          const value = (rate.value || "").trim()
                          return (
                            <div key={idx} className="leading-snug">
                              {label}
                              {label && value && (
                                <span className="text-gray-600 font-normal">-------</span>
                              )}
                              {value && <span>{value}</span>}
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </div>

                  <div className="pt-2 space-y-2">
                    {card.cta_label && (
                      <div className="text-xs font-extrabold text-blue-800 underline">
                        {card.cta_label}
                      </div>
                    )}
                    <a
                      href={card.cta_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 bg-[#16a34a] hover:bg-[#15803d] text-white font-bold text-xs sm:text-sm px-5 py-2 rounded-full shadow-sm transition-colors"
                    >
                      <WhatsAppIcon />
                      <span>WhatsApp Click to chat</span>
                    </a>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
