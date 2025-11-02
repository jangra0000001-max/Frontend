"use client"
import React, { useState, useEffect } from "react";

// Default schedules - fallback data
const defaultSchedules = [
    {
        id: "1",
        name: "VIRAJ BHAI KHAIWAL",
        whatsapp: "919999999991",
        times: [
            { label: "बटला बाजार", time: "1:20 PM" },
            { label: "गाजियाबाद", time: "2:20 PM" },
            { label: "दिल्ली मटका", time: "3:20 PM" },
            { label: "श्री गणेश", time: "4:20 PM" },
            { label: "आगरा", time: "5:20 PM" },
            { label: "फरीदाबाद", time: "5:50 PM" },
            { label: "अदर्श", time: "7:20 PM" },
            { label: "गाजियाबाद", time: "8:40 PM" },
            { label: "राजदानी", time: "10:15 PM" },
            { label: "विश्नाथ", time: "11:10 PM" },
            { label: "दिवाकर", time: "1:30 AM" },
        ],
        rate: ["जोडी रे 10---960", "ओपन रे 100---960"],
    },
];

function ScheduleCard({ name, times, rate, whatsapp, companyTagline }) {
    return (
        <div className="bg-gradient-to-b from-yellow-100 to-yellow-200 border-2 border-dashed border-orange-400 rounded-xl w-80 p-6 shadow-md flex flex-col items-center">
            <div className="font-bold text-center text-yellow-900 mb-1">
                {companyTagline || "---मोती सट्टा कंपनी का No 1 खाईवाल---"}
            </div>
            <div className="font-bold text-center text-lg mb-3">☸ {name} ☸</div>
            <ul className="text-base mb-3 w-full">
                {times.map(({ label, time }, idx) => (
                    <li
                        key={idx}
                        className="mb-1 text-black"
                    >
                        ☯ {label} ---------- {time}
                    </li>
                ))}
            </ul>
            <div className="my-1 text-center text-gray-800">
                <div>
                    ☸ <b>Rate list</b> ☸
                </div>
                <div>
                    {rate && rate[0] ? rate[0] : "जोडी रे 10---960"}
                    <br />
                    {rate && rate[1] ? rate[1] : "ओपन रे 100---960"}
                </div>
            </div>
            <div className="font-bold text-center my-1 text-black">
                ☸ {name} ☸<br />
                Game play करने के लिए नीचे क्लिक पर क्लिक करें
            </div>
            <a
                href={`https://wa.me/${whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className=""
            >
                <img
                    src="/whatapp.png"
                    alt="WhatsApp"
                />
            </a>
        </div>
    );
}

export default function ScheduleCards({ data }) {
    const [schedules, setSchedules] = useState([]);
    const [loading, setLoading] = useState(true);
    const [companyTagline, setCompanyTagline] = useState("---मोती सट्टा कंपनी का No 1 खाईवाल---");

    useEffect(() => {
        fetchScheduleCards();
        fetchCompanyTagline();
    }, []);

    const fetchCompanyTagline = async () => {
        try {
            const response = await fetch('/api/latest-settings');
            const result = await response.json();
            if (result.success && result.data.companyTagline) {
                setCompanyTagline(result.data.companyTagline);
            }
        } catch (error) {
            console.error('Error fetching company tagline:', error);
        }
    };

    const fetchScheduleCards = async () => {
        try {
            setLoading(true);
            const response = await fetch('/api/schedule-cards');
            const result = await response.json();
            
            if (result.success && result.data.length > 0) {
                // Convert database format to component format
                const formattedSchedules = result.data.map((card) => ({
                    id: card._id || card.id,
                    name: card.name,
                    whatsapp: card.whatsapp,
                    times: card.times || [],
                    rate: card.rate || ["जोडी रे 10---960", "ओपन रे 100---960"],
                }));
                setSchedules(formattedSchedules);
            } else {
                // Fallback to default if no data
                setSchedules(defaultSchedules);
            }
        } catch (error) {
            console.error('Error fetching schedule cards:', error);
            // Fallback to default on error
            setSchedules(defaultSchedules);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex flex-row gap-5 mt-8 flex-wrap justify-evenly container mx-auto px-4">
                <div className="bg-gradient-to-b from-gray-200 to-gray-300 border-2 border-dashed border-gray-400 rounded-xl w-80 p-6 shadow-md animate-pulse">
                    <div className="h-4 w-full bg-gray-400 rounded mb-1"></div>
                    <div className="h-6 w-48 bg-gray-400 rounded mx-auto mb-3"></div>
                    <div className="space-y-2 mb-3">
                        {[1, 2, 3, 4].map((i) => (
                            <div key={i} className="h-4 w-full bg-gray-400 rounded"></div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="flex flex-row gap-5 mt-8 flex-wrap justify-evenly container mx-auto px-4">
            {schedules.length === 0 ? (
                <div className="text-center text-gray-500 py-8">
                    No schedules available
                </div>
            ) : (
                schedules.map((s) => (
                    <ScheduleCard
                        key={s.id}
                        {...s}
                        companyTagline={companyTagline}
                    />
                ))
            )}
        </div>
    );
}
