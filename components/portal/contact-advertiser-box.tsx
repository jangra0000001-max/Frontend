"use client"

interface ContactAdvertiserBoxProps {
  greeting?: string
  description?: string
  personName?: string
  warningNote?: string
  whatsappUrl?: string
  telegramUrl?: string
}

export default function ContactAdvertiserBox({
  greeting,
  description,
  personName,
  warningNote,
  whatsappUrl,
  telegramUrl,
}: ContactAdvertiserBoxProps) {
  if (!personName && !description && !whatsappUrl && !telegramUrl) return null

  return (
    <section aria-label="Advertisement & Direct Contact" className="w-full px-2 sm:px-4">
      <div className="ref-container">
        <div className="bg-gradient-to-b from-[#ffd800] via-[#fef9c3] to-white border-2 border-dashed border-red-500 rounded-xl p-5 sm:p-7 text-center space-y-3">
          {greeting && <div className="text-xs sm:text-sm font-bold text-black">{greeting}</div>}

          {description && (
            <p className="text-xs sm:text-sm font-semibold text-gray-900 max-w-2xl mx-auto leading-relaxed">
              {description}
            </p>
          )}

          {personName && (
            <div className="text-base sm:text-lg font-black uppercase text-black tracking-wide">
              {personName}
            </div>
          )}

          {whatsappUrl && (
            <div>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[#16a34a] hover:bg-[#15803d] text-white font-bold text-xs sm:text-sm px-6 py-2 rounded-full shadow-sm transition-colors"
              >
                <span>WhatsApp Click to chat</span>
              </a>
            </div>
          )}

          {warningNote && (
            <p className="text-[11px] sm:text-xs font-bold text-gray-800 max-w-2xl mx-auto pt-1 leading-relaxed">
              {warningNote}
            </p>
          )}

          {telegramUrl && (
            <div className="pt-1">
              <a
                href={telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[#0284c7] hover:bg-[#0369a1] text-white font-bold text-xs sm:text-sm px-6 py-2 rounded-full shadow-sm transition-colors"
              >
                <span>Telegram Click to join</span>
              </a>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
