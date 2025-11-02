"use client"
import React, { useState, useEffect } from 'react'
import Header from '@/components/header'
import Footer from '@/components/footer'
import { useParams } from "next/navigation"

interface ChartData {
  game: string
  year: string
  chartData: string[][]
  createdAt: string
  updatedAt: string
}

const page = () => {
  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ]
  
  const params = useParams()
  const slug = params?.chart as string
  const [chartData, setChartData] = useState<string[][]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [game, setGame] = useState<string>("")
  const [year, setYear] = useState<string>("")

  const getGameAndYear = (slug: string) => {
    const lastDashIndex = slug.lastIndexOf("-")
    if (lastDashIndex === -1) return ["gali", "2023"]
    const game = slug.substring(0, lastDashIndex)
    const year = slug.substring(lastDashIndex + 1)
    return [game, year]
  }

  useEffect(() => {
    if (slug) {
      const [gameName, yearValue] = getGameAndYear(slug)
      setGame(gameName)
      setYear(yearValue)
      fetchChartData(gameName, yearValue)
    }
  }, [slug])

  const fetchChartData = async (gameName: string, yearValue: string) => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await fetch(`/api/yearchart/${gameName}/${yearValue}`)
      const result = await response.json()
      
      if (result.success) {
        setChartData(result.data.chartData || generateEmptyChart())
      } else {
        setError(result.error || 'Failed to fetch chart data')
        setChartData(generateEmptyChart())
      }
    } catch (err) {
      console.error('Error fetching chart data:', err)
      setError('Failed to fetch chart data')
      setChartData(generateEmptyChart())
    } finally {
      setLoading(false)
    }
  }

  const generateEmptyChart = () => {
    return Array.from({ length: 31 }, (_, i) => {
      const row = []
      row.push(i + 1 < 10 ? `0${i + 1}` : `${i + 1}`)
      for (let j = 0; j < 12; j++) {
        row.push("-")
      }
      return row
    })
  }

  const updateChartData = async (dayIndex: number, monthIndex: number, value: string) => {
    try {
      const newChartData = [...chartData]
      newChartData[dayIndex][monthIndex + 1] = value // +1 because first column is day number
      
      setChartData(newChartData)
      
      // Save to database
      const response = await fetch(`/api/yearchart/${game}/${year}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          chartData: newChartData
        })
      })
      
      const result = await response.json()
      if (!result.success) {
        console.error('Failed to save chart data:', result.error)
      }
    } catch (err) {
      console.error('Error updating chart data:', err)
    }
  }

  const generateRandomData = () => {
    const newData = Array.from({ length: 31 }, (_, i) => {
      const row = []
      row.push(i + 1 < 10 ? `0${i + 1}` : `${i + 1}`)
      for (let j = 0; j < 12; j++) {
        if (Math.random() < 0.7) {
          row.push(Math.floor(Math.random() * 100).toString().padStart(2, "0"))
        } else {
          row.push("-")
        }
      }
      return row
    })
    setChartData(newData)
    
    // Save to database
    fetch(`/api/yearchart/${game}/${year}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        chartData: newData
      })
    })
  }

  if (loading) {
    return (
      <>
        <Header />
        <div className="min-h-screen w-full bg-white font-sans flex items-center justify-center">
          <div className="text-center">
            <div className="text-2xl font-bold text-black mb-4">Loading Chart Data...</div>
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-500 mx-auto"></div>
          </div>
        </div>
        <Footer />
      </>
    )
  }

  return (
    <>
      <Header />
      <div className="min-h-screen w-full bg-white font-sans">   
        <div className="bg-yellow-400 text-center py-5 border-b-4 border-yellow-700">
          <span className="text-2xl md:text-3xl font-bold text-black tracking-wide">
            {game?.charAt(0).toUpperCase() + game?.slice(1)} -- {year}
          </span>
          <div className="mt-2">
            <button
              onClick={generateRandomData}
              className="bg-red-600 text-white px-4 py-2 rounded font-bold hover:bg-red-700 transition-colors"
            >
              Generate Random Data
            </button>
          </div>
        </div>
        
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 mx-4 mt-4 rounded">
            {error}
          </div>
        )}
        
        <div className="overflow-x-auto w-full">
          <table className="w-max min-w-full border border-gray-400 text-center">
            <thead>
              <tr>
                <th className="bg-red-600 text-white font-bold px-2 py-2 border border-gray-400 min-w-[60px] sticky left-0 z-10">
                  {year}
                </th>
                {months.map((month) => (
                  <th key={month} className="bg-yellow-300 text-black font-bold px-2 py-2 border border-gray-400 min-w-[100px] whitespace-nowrap">
                    {month}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {chartData.map((row, i) => (
                <tr key={row[0]}>
                  <td className="bg-red-500 text-white font-bold px-2 py-1 border border-gray-400 min-w-[60px] sticky left-0 z-10">
                    {row[0]}
                  </td>
                  {row.slice(1).map((cell, j) => (
                    <td key={j} className="bg-white text-black px-2 py-1 border border-gray-400 min-w-[100px] whitespace-nowrap">
                      <input
                        type="text"
                        value={cell}
                        onChange={(e) => updateChartData(i, j, e.target.value)}
                        className="w-full text-center border-none outline-none bg-transparent"
                        maxLength={2}
                        placeholder="-"
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        <div className="bg-yellow-300 text-black text-center py-4 mt-8">
          <div className="text-sm">
            <strong>Note:</strong> Click on any cell to edit the value. Data is automatically saved to the database.
          </div>
        </div>
      </div>
      <Footer />      
    </>
  )
}

export default page
