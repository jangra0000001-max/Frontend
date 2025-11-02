import React from "react";
import Header from "@/components/header";
import { Phone, Mail, Clock, MessageCircle } from "lucide-react";
import Link from "next/link";
import Footer from "@/components/footer";

const Page = () => {
  return (
    <div>
      <Header />
      <section className="relative bg-gradient-to-br from-yellow-200 via-orange-100 to-yellow-50 py-16">
        {/* Title Section */}
        <div className="max-w-4xl mx-auto px-4">
          <div className="bg-gradient-to-r from-yellow-500 to-orange-400 shadow-lg border-2 border-black text-center py-6 mb-12 rounded-2xl">
            <h1 className="text-4xl md:text-5xl font-extrabold text-black drop-shadow">
              📞 संपर्क करें
            </h1>
            <p className="text-black mt-3 font-medium text-lg">
              किसी भी सहायता या जानकारी के लिए हमसे संपर्क करें
            </p>
          </div>

          {/* Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
            {/* WhatsApp */}
            <Link
              href="https://wa.me/919876543210"
              target="_blank"
              className="bg-white shadow-lg border-2 border-yellow-400 rounded-xl p-8 flex flex-col items-center justify-center gap-4 hover:bg-yellow-400 hover:text-black hover:border-black transition-all duration-300 transform hover:-translate-y-1 hover:shadow-xl"
            >
              <MessageCircle className="w-10 h-10 text-green-600" />
              <h2 className="text-2xl font-bold">WhatsApp</h2>
              <p className="text-sm text-center text-gray-700">
                सीधे WhatsApp पर चैट करें
              </p>
            </Link>

            {/* Phone */}
            <div className="bg-white shadow-lg border-2 border-orange-400 rounded-xl p-8 flex flex-col items-center justify-center gap-4 hover:bg-orange-400 hover:text-black hover:border-black transition-all duration-300 transform hover:-translate-y-1 hover:shadow-xl">
              <Phone className="w-10 h-10 text-blue-600" />
              <h2 className="text-2xl font-bold">फ़ोन सपोर्ट</h2>
              <p className="text-sm">+91 98765 43210</p>
            </div>

            {/* Email */}
            <div className="bg-white shadow-lg border-2 border-yellow-400 rounded-xl p-8 flex flex-col items-center justify-center gap-4 hover:bg-yellow-400 hover:text-black hover:border-black transition-all duration-300 transform hover:-translate-y-1 hover:shadow-xl">
              <Mail className="w-10 h-10 text-red-600" />
              <h2 className="text-2xl font-bold">ईमेल सपोर्ट</h2>
              <p className="text-sm">support@a7satta.com</p>
            </div>

            {/* Support Time */}
            <div className="bg-white shadow-lg border-2 border-orange-400 rounded-xl p-8 flex flex-col items-center justify-center gap-4 hover:bg-orange-400 hover:text-black hover:border-black transition-all duration-300 transform hover:-translate-y-1 hover:shadow-xl">
              <Clock className="w-10 h-10 text-purple-600" />
              <h2 className="text-2xl font-bold">सपोर्ट समय</h2>
              <p className="text-sm">24/7 उपलब्ध</p>
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
};

export default Page;
