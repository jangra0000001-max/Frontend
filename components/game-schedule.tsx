interface GameScheduleProps {
  data?: {
    socialLinks?: Array<{
      _id?: string
      platform?: string
      name?: string
      link?: string
      description?: string
      isActive?: boolean
    }>
  } | null
}

export default function GameSchedule({ data }: GameScheduleProps) {
  // Get WhatsApp link from social links array
  // Find the first active WhatsApp link
  const whatsappData = data?.socialLinks?.find(link => 
    link.platform === 'WhatsApp' && link.isActive === true
  )

  // Use WhatsApp link from API or fallback to default
  const whatsappLink = whatsappData?.link || "https://wa.me/919999999999"
  const whatsappName = whatsappData?.name || "WhatsApp Support"
  const whatsappDescription = whatsappData?.description || ""

  return (
    <div className=" py-10 text-center">
      <div className="max-w-4xl mx-auto px-4 border-4 border-dashed border-red-500 rounded-xl p-8 bg-gradient-to-b from-yellow-400 to-white">
        <h2 className="text-lg md:text-xl font-bold mb-4 text-black">
        नमस्कार साथियो
अपनी गेम का रिजल्ट हमारी web साइट पर लगवाने के लिए संपर्क करें। 
        </h2>
        
        {/* Display WhatsApp name if available */}
        {whatsappData && (
          <div className="mb-4">
            <p className="text-base md:text-lg font-semibold text-black mb-2">
              {whatsappName}
            </p>
            {whatsappDescription && (
              <p className="text-sm text-gray-700 italic">
                {whatsappDescription}
              </p>
            )}
          </div>
        )}
       
        <a
          href={whatsappLink}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block"
        >
          <img
            src="/whatapp.png"
            alt={`${whatsappName} - Click to Chat on WhatsApp`}
            className="mx-auto w-48 md:w-64 hover:scale-105 transition-transform duration-200"
          />
        </a>
        <p className="text-sm md:text-base text-gray-600 p-4">NOTE: इस नंबर पर लीक गेम नही मिलता गेम लेने वाले भाई कॉल या मैसेज न करें।</p>
      </div>
    </div>
  );
}
