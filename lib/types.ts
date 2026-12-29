export type GameSectionType = "hero_featured" | "special_banner" | "main_table_1" | "main_table_2"

export type TableSection = "main_table_1" | "main_table_2" | "none"

export type ResultStatus = "published" | "scheduled" | "pending"

export interface GameRow {
  id: string
  name: string
  slug: string
  result_time: string
  section_type: GameSectionType
  show_in_hero: boolean
  show_in_banner: boolean
  table_section: TableSection
  display_order: number
  is_active: boolean
  created_at?: string
  updated_at?: string
}

export interface DailyResultRow {
  id: string
  game_id: string
  result_date: string
  result_number: string | null
  publish_at: string
  status: ResultStatus
  created_at?: string
  updated_at?: string
}

export interface KhaiwalTiming {
  label: string
  time: string
}

export interface KhaiwalRate {
  label: string
  value: string
}

export interface KhaiwalCardRow {
  id: string
  header_tag: string
  name: string
  crown_count: number
  timings: KhaiwalTiming[]
  rate_list_title?: string
  rates?: KhaiwalRate[]
  cta_label: string
  cta_url: string
  display_order: number
  is_active: boolean
  created_at?: string
  updated_at?: string
}

export interface SiteConfigRow {
  id?: string | number
  site_title: string
  site_logo_text: string
  marquee_text: string
  hero_top_hindi_tagline: string
  whatsapp_promo_text: string
  whatsapp_channel_url: string
  highlight_notice_1: string
  highlight_notice_1_url: string
  highlight_notice_2: string
  highlight_notice_2_url: string
  contact_greeting: string
  contact_description: string
  contact_person_name: string
  contact_warning_note: string
  contact_whatsapp_url: string
  contact_telegram_url: string
  default_chart_year: number
  footer_copyright: string
  footer_disclaimer: string
  seo_title: string
  seo_description: string
  seo_keywords: string
  updated_at?: string
}
