import { useState, useEffect } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useAccount } from "wagmi";

const NAV_LINKS = [
  { to: "/",            label: "Home" },
  { to: "/causes",      label: "Causes" },
  { to: "/my-seva",     label: "My Seva" },
  { to: "/leaderboard", label: "Leaderboard" },
];

/* ── 4-dot minimal brutalist brand icon ─── */
function BrandIcon() {
  return (
    <svg width="30" height="30" viewBox="0 0 30 30" fill="none" aria-hidden="true" style={{ 
      border: "1.5px solid #111827", 
      borderRadius: "9px", 
      padding: "4px", 
      background: "#FFFDF9", 
      boxShadow: "2px 2px 0 #111827",
      display: "block"
    }}>
      <rect x="3"  y="3"  width="10" height="10" rx="2" fill="#F97316" />
      <rect x="15" y="3"  width="10" height="10" rx="2" fill="#FB923C" fillOpacity="0.8" />
      <rect x="3"  y="15" width="10" height="10" rx="2" fill="#FB923C" fillOpacity="0.8" />
      <rect x="15" y="15" width="10" height="10" rx="2" fill="#EAB308" fillOpacity="0.6" />
    </svg>
  );
}

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { isConnected }         = useAccount();
  const location                = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => { setMenuOpen(false); }, [location]);

  return (
    <nav
      style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 100,
        height: scrolled ? 76 : 84,
        display: "flex", alignItems: "center",
        transition: "all 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
        background: scrolled ? "rgba(250, 249, 245, 0.94)" : "rgba(250, 249, 245, 0.7)",
        backdropFilter: "blur(16px)",
        WebkitBackdropFilter: "blur(16px)",
        borderBottom: scrolled ? "1.5px solid #111827" : "1.5px solid transparent",
        boxShadow: scrolled ? "0 8px 30px rgba(17,24,39,0.04)" : "none",
      }}
    >
      <div
        className="container"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "1.5rem",
        }}
      >
        {/* ── Logo ── */}
        <Link
          to="/"
          style={{
            display: "flex", alignItems: "center", gap: 10,
            textDecoration: "none", flexShrink: 0,
            transition: "transform 0.2s ease"
          }}
          onMouseEnter={(e) => { e.currentTarget.style.transform = "scale(1.02)"; }}
          onMouseLeave={(e) => { e.currentTarget.style.transform = "scale(1)"; }}
        >
          <BrandIcon />
          <span
            className="font-display"
            style={{
              fontSize: 18, fontWeight: 800,
              color: "#111827", letterSpacing: "-0.03em",
              textTransform: "uppercase"
            }}
          >
            Seva<span style={{ color: "var(--saffron)" }}>Pay</span>
          </span>
        </Link>

        {/* ── Desktop nav links — centered ── */}
        <div
          className="hidden md:flex"
          style={{ alignItems: "center", gap: "0.5rem", flex: 1, justifyContent: "center" }}
        >
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              style={({ isActive }) => ({
                padding: "0.45rem 1rem",
                borderRadius: 99,
                fontSize: 12,
                fontWeight: 800,
                color: isActive ? "#FFFDF9" : "#111827",
                textDecoration: "none",
                transition: "all 0.2s cubic-bezier(0.16, 1, 0.3, 1)",
                background: isActive ? "#111827" : "transparent",
                border: isActive ? "1.5px solid #111827" : "1.5px solid transparent",
                letterSpacing: "0.06em",
                textTransform: "uppercase"
              })}
              onMouseEnter={(e) => {
                if (e.currentTarget.getAttribute("aria-current") !== "page") {
                  e.currentTarget.style.background = "rgba(17,24,39,0.05)";
                  e.currentTarget.style.borderColor = "#111827";
                }
              }}
              onMouseLeave={(e) => {
                const isActive = e.currentTarget.getAttribute("aria-current") === "page";
                if (!isActive) {
                  e.currentTarget.style.background = "transparent";
                  e.currentTarget.style.borderColor = "transparent";
                }
              }}
            >
              {item.label}
            </NavLink>
          ))}
        </div>

        {/* ── Desktop right — wallet & network ── */}
        <div className="hidden md:flex" style={{ alignItems: "center", gap: "0.75rem", flexShrink: 0 }}>
          {isConnected && (
            <span
              style={{
                display: "inline-flex", alignItems: "center", gap: 6,
                fontSize: 10, fontWeight: 800, color: "#111827",
                padding: "6px 12px", borderRadius: 99,
                background: "#FFFDF9",
                border: "1.5px solid #111827",
                boxShadow: "2px 2px 0 var(--saffron)",
                letterSpacing: "0.06em",
                textTransform: "uppercase"
              }}
            >
              <span style={{
                width: 6, height: 6, borderRadius: "50%",
                background: "#22c55e", display: "inline-block",
                animation: "livePulseBrutal 2s infinite alternate",
              }} />
              BASE SEPOLIA
            </span>
          )}
          
          <div style={{
            border: "1.5px solid #111827",
            borderRadius: "14px",
            background: "#111827",
            boxShadow: scrolled ? "3px 3px 0 var(--saffron)" : "4px 4px 0 var(--saffron)",
            padding: "2px",
            transition: "all 0.25s cubic-bezier(0.16, 1, 0.3, 1)",
          }}>
            <ConnectButton
              chainStatus="icon"
              showBalance={false}
              label="Connect"
            />
          </div>
        </div>

        {/* ── Mobile hamburger ── */}
        <button
          className="md:hidden"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
          style={{
            width: 40, height: 40, borderRadius: 10,
            border: "1.5px solid #111827",
            background: menuOpen ? "var(--saffron)" : "#FFFDF9",
            boxShadow: "2px 2px 0 #111827",
            display: "flex", alignItems: "center", justifyContent: "center",
            cursor: "pointer", transition: "all 0.2s ease",
            color: menuOpen ? "#FFFDF9" : "#111827",
            flexShrink: 0,
          }}
        >
          {menuOpen ? (
            <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M14 4L4 14M4 4l10 10" strokeLinecap="round" />
            </svg>
          ) : (
            <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M2.5 5.5h13M2.5 9.5h13M2.5 13.5h13" strokeLinecap="round" />
            </svg>
          )}
        </button>
      </div>

      {/* ── Mobile dropdown ── */}
      {menuOpen && (
        <div
          className="md:hidden"
          style={{
            position: "absolute", top: scrolled ? 76 : 84, left: 0, right: 0,
            background: "#FFFDF9",
            borderBottom: "1.5px solid #111827",
            boxShadow: "0 16px 40px rgba(17,24,39,0.06)",
            animation: "fadeIn 0.2s cubic-bezier(0.16, 1, 0.3, 1)",
            zIndex: 99,
          }}
        >
          <div className="container" style={{ padding: "1.25rem var(--container-pad-x)" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", marginBottom: "1.25rem" }}>
              {NAV_LINKS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === "/"}
                  style={({ isActive }) => ({
                    padding: "0.75rem 1.25rem",
                    borderRadius: 12,
                    fontSize: 13, fontWeight: 800,
                    color: isActive ? "#FFFDF9" : "#111827",
                    background: isActive ? "#111827" : "transparent",
                    border: isActive ? "1.5px solid #111827" : "1.5px solid transparent",
                    textDecoration: "none",
                    transition: "all 0.2s ease",
                    letterSpacing: "0.06em",
                    textTransform: "uppercase"
                  })}
                >
                  {item.label}
                </NavLink>
              ))}
            </div>
            <div style={{
              display: "flex",
              flexDirection: "column",
              gap: "0.75rem",
              borderTop: "1.5px solid #111827",
              paddingTop: "1.25rem"
            }}>
              {isConnected && (
                <span
                  style={{
                    display: "inline-flex", alignItems: "center", gap: 6,
                    fontSize: 10, fontWeight: 800, color: "#111827",
                    padding: "6px 12px", borderRadius: 99,
                    background: "#FFFDF9",
                    border: "1.5px solid #111827",
                    boxShadow: "2px 2px 0 var(--saffron)",
                    alignSelf: "flex-start",
                    letterSpacing: "0.06em",
                    textTransform: "uppercase"
                  }}
                >
                  <span style={{
                    width: 6, height: 6, borderRadius: "50%",
                    background: "#22c55e", display: "inline-block",
                  }} />
                  BASE SEPOLIA
                </span>
              )}
              <div style={{
                border: "1.5px solid #111827",
                borderRadius: "14px",
                background: "#111827",
                boxShadow: "4px 4px 0 var(--saffron)",
                padding: "2px",
                alignSelf: "stretch",
                display: "flex",
                justifyContent: "center"
              }}>
                <ConnectButton chainStatus="icon" showBalance={false} label="Connect Wallet" />
              </div>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
