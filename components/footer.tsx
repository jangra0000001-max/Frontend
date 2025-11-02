interface FooterProps {
  settings?: {
    siteName?: string
    siteDescription?: string
    contactEmail?: string
    contactPhone?: string
  } | null
}

export default function Footer({ settings }: FooterProps) {
  const siteName = settings?.siteName || "A7 Satta King";
  const siteDescription = settings?.siteDescription || "Your most trusted source for fastest and most accurate Satta King results, comprehensive charts, and complete game information. We provide 24/7 live updates for all major Satta King games.";
  const contactEmail = settings?.contactEmail || "info@a7satta.com";
  const contactPhone = settings?.contactPhone || "+91 XXXXX XXXXX";
  const currentYear = new Date().getFullYear();
  const quickLinks = [
    "Live Results",
    "Gali Result",
    "Disawar Result",
    "Faridabad Result",
    "Ghaziabad Result",
    "Delhi Bazaar Result",
    "Shri Ganesh Result",
    "Taj Result",
    "New Delhi Result",
  ]

  const gameLinks = [
    "Satta King Chart",
    "Monthly Chart",
    "Weekly Chart",
    "Daily Chart",
    "Game Rules",
    "Betting Guide",
    "Result Archive",
    "Historical Data",
    "Game Schedule",
  ]

  const importantLinks = [
    "About Us",
    "Contact Us",
    "Privacy Policy",
    "Terms of Service",
    "Disclaimer",
    "Responsible Gaming",
    "Support Center",
    "FAQ",
    "Site Map",
  ]

  return (
    <footer style={{ backgroundColor: "#000", color: "#FFD700", padding: "40px 0 20px" }}>
      <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "0 16px" }}>
        {/* Main Footer Content */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
            gap: "32px",
            marginBottom: "32px",
          }}
        >
          {/* Company Info */}
          <div>
            <h3 style={{ fontSize: "24px", fontWeight: "bold", marginBottom: "16px", color: "#FFD700" }}>
              {siteName}
            </h3>
            <p style={{ fontSize: "14px", color: "#FFD700", marginBottom: "16px", lineHeight: "1.6" }}>
              {siteDescription}
            </p>
            <div style={{ fontSize: "14px", lineHeight: "1.8" }}>
              <div style={{ marginBottom: "8px" }}>📍 New Delhi, India</div>
              <div style={{ marginBottom: "8px" }}>📞 {contactPhone}</div>
              <div style={{ marginBottom: "8px" }}>📧 {contactEmail}</div>
              <div>🌐 www.{siteName.toLowerCase().replace(/\s+/g, '')}.com</div>
            </div>
          </div>

          {/* Quick Results */}
          <div>
            <h4 style={{ fontSize: "18px", fontWeight: "bold", marginBottom: "16px", color: "#FFD700" }}>
              QUICK RESULTS
            </h4>
            <ul style={{ listStyle: "none", padding: 0, margin: 0, fontSize: "14px", lineHeight: "2" }}>
              {quickLinks.map((link, index) => (
                <li key={index}>
                  <a href="#" style={{ color: "#FFD700", textDecoration: "none" }}>
                    ▶ {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Charts & Games */}
          <div>
            <h4 style={{ fontSize: "18px", fontWeight: "bold", marginBottom: "16px", color: "#FFD700" }}>
              CHARTS & GAMES
            </h4>
            <ul style={{ listStyle: "none", padding: 0, margin: 0, fontSize: "14px", lineHeight: "2" }}>
              {gameLinks.map((link, index) => (
                <li key={index}>
                  <a href="#" style={{ color: "#FFD700", textDecoration: "none" }}>
                    ▶ {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Important Links */}
          <div>
            <h4 style={{ fontSize: "18px", fontWeight: "bold", marginBottom: "16px", color: "#FFD700" }}>
              IMPORTANT LINKS
            </h4>
            <ul style={{ listStyle: "none", padding: 0, margin: 0, fontSize: "14px", lineHeight: "2" }}>
              {importantLinks.map((link, index) => (
                <li key={index}>
                  <a href="#" style={{ color: "#FFD700", textDecoration: "none" }}>
                    ▶ {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Footer */}
        <div
          style={{
            borderTop: "2px solid #FFD700",
            paddingTop: "20px",
            textAlign: "center",
          }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
              gap: "16px",
              alignItems: "center",
              marginBottom: "16px",
            }}
          >
            <div style={{ fontSize: "16px", fontWeight: "bold" }}>© {currentYear} {siteName}. All Rights Reserved.</div>
            <div style={{ fontSize: "14px" }}>Designed for Entertainment & Information Only</div>
            <div style={{ display: "flex", justifyContent: "center", gap: "16px", fontSize: "14px" }}>
              <a href="#" style={{ color: "#FFD700", textDecoration: "none" }}>
                Privacy Policy
              </a>
              <span>|</span>
              <a href="#" style={{ color: "#FFD700", textDecoration: "none" }}>
                Terms of Service
              </a>
              <span>|</span>
              <a href="#" style={{ color: "#FFD700", textDecoration: "none" }}>
                Contact Us
              </a>
            </div>
          </div>

          <div style={{ fontSize: "12px", color: "#FFD700", maxWidth: "800px", margin: "0 auto", lineHeight: "1.6" }}>
            <p style={{ margin: 0 }}>
              This website provides information about Satta King games for educational and entertainment purposes only.
              We are not involved in any gambling activities and do not accept bets. All results are collected from
              public sources and we cannot guarantee their accuracy. Users must verify results from official sources.
              Gambling may be illegal in your jurisdiction - please check local laws before participating. Play
              responsibly and never bet more than you can afford to lose.
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}
