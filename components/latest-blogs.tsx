"use client"

import React, { useState, useEffect } from "react"
import Link from "next/link"
import { apiUrl } from "@/lib/api-url"

interface BlogCardItem {
  id?: string
  _id?: string
  title: string
  slug: string
  excerpt?: string
  cover_image?: string
  coverImage?: string
  published_at?: string
  publishedAt?: string
}

export default function LatestBlogs({
  siteName = "A7SATTA",
  initialBlogs,
}: {
  siteName?: string
  initialBlogs?: BlogCardItem[]
}) {
  const [blogs, setBlogs] = useState<BlogCardItem[]>(initialBlogs || [])
  const [loading, setLoading] = useState(!initialBlogs)

  useEffect(() => {
    if (initialBlogs) {
      setBlogs(initialBlogs)
      setLoading(false)
      return
    }
    let active = true
    fetch(apiUrl("/api/blogs?limit=4"))
      .then((res) => res.json())
      .then((json) => {
        if (active && json.success && Array.isArray(json.data)) {
          setBlogs(json.data)
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [initialBlogs])

  return (
    <section
      aria-label="Latest Blogs"
      className="w-full bg-[#080a0e] text-white py-8 px-3 sm:px-6 mt-4"
    >
      <div className="ref-container">
        <div className="flex items-center justify-between mb-6 border-b border-neutral-800 pb-3">
          <h2 className="text-lg sm:text-xl font-extrabold uppercase tracking-wide text-white">
            {siteName.toUpperCase()} BLOG
          </h2>
          <Link
            href="/blog"
            className="text-xs sm:text-sm font-bold text-[#ffd800] hover:underline"
          >
            View All Articles →
          </Link>
        </div>

        {loading ? (
          <div className="text-center py-8 text-gray-400 text-sm">Loading latest articles...</div>
        ) : blogs.length === 0 ? (
          <div className="text-center py-8 text-gray-400 text-sm">No published articles yet.</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {blogs.map((blog, bIdx) => {
              const pub = blog.published_at || blog.publishedAt
              const img = blog.cover_image || blog.coverImage
              const dateLabel = pub
                ? new Date(pub).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })
                : ""

              return (
                <Link
                  key={blog.id || blog._id || blog.slug}
                  href={`/blog/${blog.slug}`}
                  className="bg-[#ffd800] text-black border border-[#333333] flex flex-col overflow-hidden hover:opacity-95 transition-opacity"
                >
                  <div className="w-full h-48 bg-neutral-900 overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={
                        !img || img === "/placeholder.jpg"
                          ? bIdx % 2 === 0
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
                      <h3 className="font-extrabold text-base sm:text-lg uppercase leading-snug mb-2">
                        {blog.title}
                      </h3>
                      {dateLabel && (
                        <div className="text-xs font-semibold text-black/75 mb-2">
                          Posted on {dateLabel}
                        </div>
                      )}
                      {blog.excerpt && (
                        <p className="text-xs text-black/85 line-clamp-2 mb-3">{blog.excerpt}</p>
                      )}
                    </div>
                    <span className="text-xs font-extrabold uppercase underline">Read More →</span>
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
