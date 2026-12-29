import React from "react"
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest"
import { cleanup, render } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { http, HttpResponse } from "msw"
import { setupServer } from "msw/node"
import LiveTables from "@/components/portal/live-tables"
import HeroAndBanner, { PortalGameItem } from "@/components/portal/hero-and-banner"
import NoticesAndKhaiwals from "@/components/portal/notices-and-khaiwals"
import LoginPage from "@/app/login/page"

const pushMock = vi.fn()
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: pushMock, refresh: vi.fn() }),
}))

const server = setupServer()

beforeAll(() => server.listen())
afterEach(() => {
  cleanup()
  server.resetHandlers()
  pushMock.mockReset()
  localStorage.clear()
})
afterAll(() => server.close())

const sampleGames: PortalGameItem[] = [
  {
    id: "g1",
    name: "DISAWER",
    slug: "disawer",
    result_time: "05:15:00",
    time_display: "5:15 AM",
    section_type: "main_table_1",
    display_order: 1,
    yesterday_result: "07",
    today_result: "00",
    is_waiting: false,
  },
  {
    id: "g2",
    name: "GALI",
    slug: "gali",
    result_time: "23:30:00",
    time_display: "11:30 PM",
    section_type: "main_table_1",
    display_order: 2,
    yesterday_result: null,
    today_result: null,
    is_waiting: true,
  },
]

describe("Portal UI Components (RTL)", () => {
  it("renders LiveTables with leading zeros preserved, -- for missing yesterday, and WAIT badge", () => {
    const view = render(<LiveTables table1={sampleGames} table2={[]} />)
    expect(view.getByText("DISAWER")).toBeInTheDocument()
    expect(view.getByText("07")).toBeInTheDocument()
    expect(view.getByText("00")).toBeInTheDocument()
    expect(view.getByText("GALI")).toBeInTheDocument()
    expect(view.getByText("--")).toBeInTheDocument()
    expect(view.getByText("WAIT")).toBeInTheDocument()
  })

  it("renders HeroAndBanner with featured game, special banner, and WAIT state", () => {
    const view = render(
      <HeroAndBanner
        heroTagline="Fastest Live Results"
        heroFeatured={[sampleGames[0]]}
        specialBanner={[sampleGames[1]]}
        serverTimeISO="2026-12-09T07:00:00.000Z"
      />
    )
    expect(view.getByText("Fastest Live Results")).toBeInTheDocument()
    expect(view.getByText("DISAWER")).toBeInTheDocument()
    expect(view.getByText("00")).toBeInTheDocument()
    expect(view.getByText("GALI")).toBeInTheDocument()
    expect(view.getByText("WAIT")).toBeInTheDocument()
  })

  it("renders HeroAndBanner holdover hero_result until noon even when today_result is null", () => {
    const view = render(
      <HeroAndBanner
        heroTagline="Live Highlight"
        heroFeatured={[
          {
            ...sampleGames[1],
            name: "GALI",
            yesterday_result: "42",
            today_result: null,
            hero_result: "42",
            hero_is_holdover: true,
            is_waiting: true,
          },
        ]}
        specialBanner={[]}
        serverTimeISO="2026-12-30T05:00:00.000Z"
      />
    )
    expect(view.getByText("GALI")).toBeInTheDocument()
    expect(view.getByText("42")).toBeInTheDocument()
    expect(view.queryByText("WAIT")).not.toBeInTheDocument()
  })

  it("shows Khaiwal Rate list only when non-empty rates are provided", () => {
    const baseCard = {
      id: "k1",
      header_tag: "--Tag--",
      name: "YES BHAI KHAIWAL",
      crown_count: 2,
      timings: [{ label: "GALI", time: "11:25 pm" }],
      cta_label: "Click below",
      cta_url: "https://wa.me/919999999999",
      display_order: 1,
      is_active: true,
    }

    const withRates = render(
      <NoticesAndKhaiwals
        khaiwalCards={[
          {
            ...baseCard,
            rate_list_title: "🤑 Rate list 💸",
            rates: [
              { label: "जोड़ी रेट 10", value: "960" },
              { label: "हरूफ रेट 100", value: "960" },
            ],
          },
        ]}
      />
    )
    expect(withRates.getByText("🤑 Rate list 💸")).toBeInTheDocument()
    expect(withRates.getByText("जोड़ी रेट 10")).toBeInTheDocument()
    expect(withRates.getByText("हरूफ रेट 100")).toBeInTheDocument()
    withRates.unmount()

    const withoutRates = render(
      <NoticesAndKhaiwals
        khaiwalCards={[
          {
            ...baseCard,
            id: "k2",
            rates: [{ label: "   ", value: "" }],
          },
        ]}
      />
    )
    expect(withoutRates.queryByText(/Rate list/i)).not.toBeInTheDocument()
  })
})

describe("LoginPage Real-Time Validation & MSW API Integration", () => {
  it("shows real-time inline validation errors on empty/short inputs", async () => {
    const user = userEvent.setup()
    const view = render(<LoginPage />)

    await user.click(view.getByRole("button", { name: /Sign In to Admin Panel/i }))
    expect(view.getByText("Username is required.")).toBeInTheDocument()
    expect(view.getByText("Password is required.")).toBeInTheDocument()

    await user.type(view.getByLabelText(/Administrator Username/i), "a")
    expect(view.getByText("Username must be at least 2 characters.")).toBeInTheDocument()

    await user.type(view.getByLabelText(/^Password$/i), "123")
    expect(view.getByText("Password must be at least 4 characters.")).toBeInTheDocument()
  })

  it("handles 401 authentication failure cleanly via MSW", async () => {
    server.use(
      http.post("/api/auth/login", () =>
        HttpResponse.json({ success: false, error: "Invalid credentials" }, { status: 401 })
      )
    )

    const user = userEvent.setup()
    const view = render(<LoginPage />)

    await user.type(view.getByLabelText(/Administrator Username/i), "admin")
    await user.type(view.getByLabelText(/^Password$/i), "wrongpass")
    await user.click(view.getByRole("button", { name: /Sign In to Admin Panel/i }))

    await vi.waitFor(() => {
      expect(view.getByText("Invalid credentials")).toBeInTheDocument()
    })
    expect(pushMock).not.toHaveBeenCalled()
  })

  it("stores token and navigates to /admin on successful login via MSW", async () => {
    server.use(
      http.post("/api/auth/login", () =>
        HttpResponse.json({
          success: true,
          data: { token: "jwt-test-token", user: { username: "admin", role: "admin" } },
        })
      )
    )

    const user = userEvent.setup()
    const view = render(<LoginPage />)

    await user.type(view.getByLabelText(/Administrator Username/i), "admin")
    await user.type(view.getByLabelText(/^Password$/i), "secret123")
    await user.click(view.getByRole("button", { name: /Sign In to Admin Panel/i }))

    await vi.waitFor(() => {
      expect(pushMock).toHaveBeenCalledWith("/admin")
    })
    expect(localStorage.getItem("satta_auth_token")).toBe("jwt-test-token")
  })
})
