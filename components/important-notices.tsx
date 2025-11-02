interface ImportantNoticesProps {
  settings?: {
    contactPhone?: string
    contactEmail?: string
  } | null
}

export default function ImportantNotices({ settings }: ImportantNoticesProps) {
  const notices = [
    "⚠️ सट्टा किंग जुआ और लॉटरी का एक रूप है, जो पूरी तरह से नंबर अनुमान लगाने पर आधारित है।",
    "🚨 हमारा किसी भी सट्टा किंग गेम से कोई संबंध नहीं है। हम केवल पुराने परिणाम और जानकारी उपलब्ध कराते हैं।",
    "📊 यह वेबसाइट केवल जानकारी देने के उद्देश्य से है। हम जुए की गतिविधियों को प्रोत्साहित नहीं करते।",
    "🎯 सभी परिणाम केवल संदर्भ हेतु हैं। कृपया आधिकारिक स्रोतों से सत्यापित करें।",
    "💰 जुआ लत लगने वाला हो सकता है। कृपया जिम्मेदारी से और अपनी सीमा में खेलें।",
    "🔒 कभी भी उतना पैसा निवेश न करें, जितना खोने की क्षमता आपके पास नहीं है।",
    "📞 किसी भी प्रश्न या सहायता के लिए केवल हमारे आधिकारिक चैनलों से संपर्क करें।",
    "⏰ परिणाम घोषित होते ही अपडेट कर दिए जाते हैं। ताज़ा अपडेट्स के लिए नियमित रूप से देखें।",
    "🎮 हम सभी प्रमुख सट्टा किंग गेम्स के सबसे तेज़ और सही परिणाम प्रदान करते हैं।",
    "📈 ऐतिहासिक डेटा और चार्ट केवल संदर्भ और विश्लेषण के लिए रखे जाते हैं।",
    "🌐 A7-satta.com पूरे भारत में विभिन्न सट्टा किंग गेम्स के लिए वास्तविक समय के परिणाम प्रदान करता है। हमारा उद्देश्य तेज़ और सटीक अपडेट देना है।",
    "🔍 ऑनलाइन कई सट्टा वेबसाइट्स उपलब्ध हैं — कृपया हमेशा स्रोतों की जाँच करें। A7-satta.com विश्वसनीय जानकारी देने के लिए प्रतिबद्ध है।",
    "🎲 प्ले बाज़ार और गली सट्टा आम सर्च किए जाने वाले नाम हैं। हम केवल परिणाम दिखाते हैं और इन खेलों से कोई संबंध नहीं रखते।",
    "❌ A7-satta.com पर कोई भी गेम सीधे नहीं खेला जाता। यह केवल रिकॉर्ड और परिणाम जानकारी का पोर्टल है, गेमिंग प्लेटफ़ॉर्म नहीं।",
    "⚖️ सट्टा किंग कई राज्यों में अवैध हो सकता है। किसी भी सट्टेबाज़ी में शामिल होने से पहले अपने स्थानीय कानूनों की जाँच करें।",
  ];

  return (
    <section className="bg-yellow-100 py-12">
      <div className="max-w-6xl mx-auto px-4">
        {/* Intro / About in Hindi */}
        <div className="text-black border-2 border-black text-center py-4 mb-6">
          <h2 className="text-3xl font-bold">A7 सट्टा किंग - दुनिया की सबसे लोकप्रिय सट्टा बाज़ार वेबसाइट</h2>
        </div>
        <div className="bg-white border-2 border-black rounded-lg p-6 text-black leading-relaxed space-y-4">
          <p>
            <strong>A7 सट्टा किंग</strong> एक तरह का लॉटरी गेम है जिसमें 00 से 99 तक के नंबरों पर सट्टा लगाया जाता है। 
            "सट्टा" का मतलब है जुआ या दांव लगाना और "मटका" का मतलब है बर्तन जिससे नंबर निकाला जाता है। 
            जिस व्यक्ति का नंबर निकलता है, उसे <strong>सट्टा किंग</strong> कहा जाता है।
          </p>
          <h3 className="text-xl font-bold">📜 सट्टा मटका का इतिहास</h3>
          <p>
            1950 के दशक में लोग बॉम्बे कॉटन एक्सचेंज और न्यूयॉर्क कॉटन एक्सचेंज की ओपनिंग और क्लोज़िंग कीमतों पर दांव लगाते थे। 
            1961 में जब यह बैन हुआ, तो <strong>कल्याणजी भगत</strong> ने 1962 में "कल्याण मटका" शुरू किया। 
            1964 में <strong>रतन खत्री</strong> ने इसे नए नियमों के साथ आगे बढ़ाया। 
            मुंबई में टेक्सटाइल मिल मज़दूरों की वजह से यह खेल और लोकप्रिय हो गया।
          </p>
          <h3 className="text-xl font-bold">🎮 सट्टा किंग कैसे खेला जाता है?</h3>
          <p>
            खिलाड़ी 0 से 99 तक किसी भी नंबर पर पैसा लगाता है। 
            क्षेत्रीय <strong>खैवाल</strong> (एजेंट) खिलाड़ियों से नंबर और पैसा लेकर कंपनी तक पहुँचाते हैं। 
            रिज़ल्ट आने पर विजेता को 90 गुना इनाम मिलता है।
          </p>
          <h3 className="text-xl font-bold">⚖️ सट्टा किंग कानूनी है या नहीं?</h3>
          <p>
            भारत में सट्टेबाज़ी अवैध है और पकड़े जाने पर जेल या जुर्माना हो सकता है। 
            फिर भी, कई लोग इसे गुप्त रूप से खेलते हैं और ऑनलाइन भी इसके रिज़ल्ट्स खोजते हैं।
          </p>
          <h3 className="text-xl font-bold">💰 कितना कमा सकते हैं?</h3>
          <p>
            यदि कोई 10 रुपये का दांव जीतता है तो उसे 900 रुपये मिलते हैं। 
            इसी तरह 20 पर 1800, 30 पर 2700 और 50 पर 4500 रुपये तक जीत सकते हैं। 
            लेकिन जोखिम भी उतना ही बड़ा है।
          </p>
          <h3 className="text-xl font-bold">🌐 ऑनलाइन सट्टा किंग</h3>
          <p>
            आजकल कई वेबसाइट्स और व्हाट्सएप ग्रुप्स रिज़ल्ट्स शेयर करते हैं। 
            लेकिन ध्यान रहे, यह भारत में अवैध है और केवल जानकारी के उद्देश्य से खेला/देखा जाता है।
          </p>
        </div>

        {/* Notices Section */}
        <div className="bg-black text-yellow-400 text-center border-2 border-black py-4 mt-10 mb-6">
          <h2 className="text-3xl font-bold uppercase">⚠️ महत्वपूर्ण नोटिस और अस्वीकरण</h2>
        </div>

        {/* Notices Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {notices.map((notice, index) => (
            <div
              key={index}
              className="bg-black text-yellow-400 border-2 border-yellow-400 rounded-lg p-4 text-sm font-medium leading-relaxed"
            >
              {notice}
            </div>
          ))}
        </div>

        {/* Contact Info */}
        <div className="bg-black text-yellow-400 border-2 border-black text-center mt-10 py-6 rounded-lg">
          <h3 className="text-xl font-bold mb-4">📞 ग्राहक सहायता</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 px-4">
            <div>
              <p className="font-semibold text-base">📞 फोन सपोर्ट</p>
              <p className="text-sm">{settings?.contactPhone || "+91 XXXXX XXXXX"}</p>
            </div>
            <div>
              <p className="font-semibold text-base">📧 ईमेल सपोर्ट</p>
              <p className="text-sm">{settings?.contactEmail || "support@a7satta.com"}</p>
            </div>
            <div>
              <p className="font-semibold text-base">⏰ सपोर्ट समय</p>
              <p className="text-sm">24/7 उपलब्ध</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
