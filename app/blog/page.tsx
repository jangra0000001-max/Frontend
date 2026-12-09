"use client"

import React, { useState, useEffect } from "react"
import Link from "next/link"
import { apiUrl } from "@/lib/api-url"
import Header from "@/components/header"
import Footer from "@/components/footer"

export default function BlogListPage() {
  const [blogs, setBlogs] = useState<any[]>([])
  const [settings, setSettings] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      fetch(apiUrl("/api/latest-settings")).then((r) => r.json()).catch(() => null),
      fetch(apiUrl("/api/blogs?limit=20")).then((r) => r.json()).catch(() => null),
    ])
      .then(([sRes, bRes]) => {
        if (sRes?.success) setSettings(sRes.data)
        if (bRes?.success) setBlogs(bRes.data || [])
      })
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="min-h-screen flex flex-col bg-[#080a0e] text-white">
      <Header settings={settings} />

      <main className="flex-1 py-8 px-3 sm:px-6">
        <div className="ref-container space-y-6">
          <div className="ref-gold-bar border border-[#333333] py-4 px-4 text-xl sm:text-2xl uppercase">
            INFORMATIONAL ARTICLES & GUIDES
          </div>

          {loading ? (
            <div className="text-center py-12 text-gray-300 font-bold">Loading articles...</div>
          ) : blogs.length === 0 ? (
            <div className="text-center py-12 text-gray-300 font-bold">No published articles yet.</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {blogs.map((blog, idx) => {
                const img = blog.cover_image || blog.coverImage
                const pub = blog.published_at || blog.publishedAt
                return (
                  <Link
                    key={blog.id || blog._id || blog.slug}
                    href={`/blog/${blog.slug}`}
                    className="bg-[#ffd800] text-black border border-[#333333] flex flex-col overflow-hidden hover:opacity-95"
                  >
                    <div className="h-48 w-full bg-neutral-900 overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={
                          !img || img === "/placeholder.jpg"
                            ? idx % 2 === 0
                              ? "/blog-charts.svg"
                              : "/blog-schedule.svg"
                            : img
                        }
                        alt={blog.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-4 flex-1 flex flex-col justify-between">
                      <div>
                        <h2 className="font-extrabold text-lg uppercase mb-2">{blog.title}</h2>
                        <p className="text-xs text-black/85 mb-3">{blog.excerpt}</p>
                      </div>
                      <div className="text-xs font-bold text-black/75">
                        {pub
                          ? new Date(pub).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })
                          : ""}
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>
          )}
        </div>
      </main>

      <Footer settings={settings} />
    </div>
  )
}
