import { Link } from "react-router-dom";

const FOOTER_LINKS = {
  Explore: [
    { label: "All Causes",   to: "/causes" },
    { label: "Leaderboard",  to: "/leaderboard" },
    { label: "My Seva",      to: "/my-seva" },
  ],
  Technology: [
    { label: "Base Sepolia",  href: "https://sepolia.base.org" },
    { label: "RainbowKit",    href: "https://rainbowkit.com" },
    { label: "BaseScan",      href: "https://sepolia.basescan.org" },
  ],
};

export default function Footer() {
  return (
    <footer
      className="editorial-canvas"
      style={{
        width: "100%",
        borderTop: "2.5px solid var(--ink)",
        position: "relative",
        overflow: "hidden",
        background: "var(--cream)",
        zIndex: 10,
      }}
    >
      {/* ── Technical Grid Overlay ─────────────────────────── */}
      <div className="editorial-grid" />

      {/* ── Main Container ─────────────────────────────────── */}
      <div
        className="container"
        style={{
          position: "relative",
          zIndex: 1,
          paddingTop: "clamp(4rem, 8vw, 6rem)",
          paddingBottom: "clamp(2.5rem, 5vw, 4rem)",
        }}
      >
        {/* Sanskrit Cultural Glyph Divider */}
        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 16, marginBottom: 32 }}>
          <span className="spiritual-glyph">ॐ</span>
          <span className="diya-glow-brutal" style={{ fontSize: 24 }}>🪔</span>
          <span className="spiritual-glyph">ॐ</span>
        </div>

        {/* Brand Block */}
        <div style={{ textAlign: "center", marginBottom: "3.5rem" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, marginBottom: 16 }}>
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
              <rect x="2" y="2" width="10" height="10" rx="0" fill="#F97316" stroke="var(--ink)" strokeWidth="1.5" />
              <rect x="16" y="2" width="10" height="10" rx="0" fill="transparent" stroke="var(--ink)" strokeWidth="1.5" />
              <rect x="2" y="16" width="10" height="10" rx="0" fill="transparent" stroke="var(--ink)" strokeWidth="1.5" />
              <rect x="16" y="16" width="10" height="10" rx="0" fill="#111827" stroke="var(--ink)" strokeWidth="1.5" />
            </svg>
            <span
              className="font-display"
              style={{ fontSize: 22, fontWeight: 800, color: "var(--ink)", letterSpacing: "-0.02em" }}
            >
              Seva<span style={{ color: "var(--saffron)" }}>Pay</span>
            </span>
          </div>

          <h2
            className="font-display"
            style={{
              fontSize: "clamp(1.8rem, 4vw, 2.5rem)",
              fontWeight: 800,
              color: "var(--ink)",
              letterSpacing: "-0.02em",
              lineHeight: 1.15,
              marginBottom: 16,
              maxWidth: 580,
              margin: "0 auto 16px",
            }}
          >
            Empowering through <span className="font-editorial">sacred giving</span>
          </h2>
          <p
            className="font-body"
            style={{
              fontSize: 14,
              color: "var(--text-muted)",
              maxWidth: 450,
              margin: "0 auto",
              lineHeight: 1.6,
            }}
          >
            Support Indian seva initiatives gaslessly on the Base Sepolia blockchain. Real-time verification, absolute trust, and permanent digital certificates.
          </p>
        </div>

        {/* Links grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
            gap: "2rem",
            marginBottom: "3.5rem",
            maxWidth: 480,
            margin: "0 auto 3.5rem",
            textAlign: "center",
          }}
        >
          {Object.entries(FOOTER_LINKS).map(([section, links]) => (
            <div key={section} style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
              <p
                className="font-display"
                style={{
                  fontSize: 11,
                  fontWeight: 800,
                  letterSpacing: "0.12em",
                  textTransform: "uppercase",
                  color: "var(--ink)",
                  marginBottom: 16,
                }}
              >
                {section}
              </p>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {links.map((l) =>
                  l.to ? (
                    <Link
                      key={l.label}
                      to={l.to}
                      className="font-body-med"
                      style={{
                        fontSize: 13,
                        color: "var(--text-muted)",
                        textDecoration: "none",
                        transition: "color 0.2s ease, transform 0.2s ease",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.color = "var(--saffron)";
                        e.currentTarget.style.transform = "translateY(-1px)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.color = "var(--text-muted)";
                        e.currentTarget.style.transform = "translateY(0)";
                      }}
                    >
                      {l.label}
                    </Link>
                  ) : (
                    <a
                      key={l.label}
                      href={l.href}
                      target="_blank"
                      rel="noreferrer"
                      className="font-body-med"
                      style={{
                        fontSize: 13,
                        color: "var(--text-muted)",
                        textDecoration: "none",
                        transition: "color 0.2s ease, transform 0.2s ease",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.color = "var(--saffron)";
                        e.currentTarget.style.transform = "translateY(-1px)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.color = "var(--text-muted)";
                        e.currentTarget.style.transform = "translateY(0)";
                      }}
                    >
                      {l.label}
                    </a>
                  )
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Powered by row */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: "0.75rem",
            marginBottom: "3.5rem",
            maxWidth: 680,
            margin: "0 auto 3.5rem",
          }}
        >
          {[
            "⛓️ Base Sepolia",
            "⛽ UGF Gasless",
            "🔐 RainbowKit",
            "🖼️ Soulbound NFTs",
            "🇮🇳 Made for India",
          ].map((t) => (
            <span
              key={t}
              className="font-body-bold"
              style={{
                padding: "6px 14px",
                borderRadius: "8px",
                fontSize: 11,
                background: "var(--cream-warm)",
                border: "1.5px solid var(--ink)",
                color: "var(--ink)",
                boxShadow: "2px 2px 0 var(--ink)",
              }}
            >
              {t}
            </span>
          ))}
        </div>

        {/* Bottom bar */}
        <div
          style={{
            borderTop: "1.5px solid var(--ink)",
            paddingTop: "2rem",
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "1.25rem",
          }}
        >
          <span className="font-body-med" style={{ fontSize: 12, color: "var(--text-muted)" }}>
            © 2026 SevaPay. All rights reserved.
          </span>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "1.5rem" }}>
            <span className="font-body-med" style={{ fontSize: 12, color: "var(--text-muted)" }}>
              Contract:{" "}
              <a
                href={`https://sepolia.basescan.org/address/${import.meta.env.VITE_CONTRACT_ADDRESS}`}
                target="_blank"
                rel="noreferrer"
                className="font-body-bold"
                style={{ color: "var(--saffron)", textDecoration: "none" }}
              >
                {import.meta.env.VITE_CONTRACT_ADDRESS?.slice(0, 10) || "0x0000..."}…
              </a>
            </span>
            <span className="font-body-med" style={{ fontSize: 12, color: "var(--text-muted)" }}>
              Privacy Policy
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
