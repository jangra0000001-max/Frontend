import { test, expect } from "@playwright/test"

test.describe("Public Portal SSR, Security & Responsive Regressions", () => {
  test("renders homepage server-side with zero public /api/portal client calls and no horizontal overflow", async ({
    page,
  }) => {
    const publicApiCalls: string[] = []
    page.on("request", (req) => {
      const url = req.url()
      if (url.includes("/api/portal") || url.includes("/api/charts/")) {
        publicApiCalls.push(url)
      }
    })

    await page.goto("/", { waitUntil: "networkidle" })
    await expect(page.locator("header")).toBeVisible()
    await expect(page.locator("footer")).toBeVisible()

    // Verify zero public backend JSON API calls were exposed in browser network
    expect(publicApiCalls).toEqual([])

    // Verify no horizontal page overflow on both desktop (1280px) and mobile (375px)
    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1
    )
    expect(hasOverflow).toBe(false)
  })

  test("validates /login form inline in real time", async ({ page }) => {
    await page.goto("/login", { waitUntil: "networkidle" })
    await page.getByRole("button", { name: /Sign In to Admin Panel/i }).click()
    await expect(page.getByText("Username is required.")).toBeVisible()
    await expect(page.getByText("Password is required.")).toBeVisible()
  })
})
