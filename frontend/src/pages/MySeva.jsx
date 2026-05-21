import { useEffect, useState } from "react";
import { useAccount, usePublicClient } from "wagmi";
import { SEVA_CERTIFICATE_ABI, CONTRACT_ADDRESS } from "../lib/contract";
import { formatUSD, truncateAddress, baseScanUrl, BLESSINGS } from "../lib/constants";
import { ConnectButton } from "@rainbow-me/rainbowkit";

/* ── Certificate Card Redesign ── */
function CertCard({ cert, tokenId }) {
  const [hover, setHover] = useState(false);

  const date = new Date(Number(cert.timestamp) * 1000).toLocaleDateString("en-IN", {
    day: "numeric", month: "long", year: "numeric",
  });
  const blessing = BLESSINGS[cert.blessingIndex] || BLESSINGS[0];

  const shareWhatsApp = () => {
    const link = baseScanUrl(tokenId);
    const msg = encodeURIComponent(
      `🙏 I contributed ${formatUSD(Number(cert.amountUSD))} to support "${cert.causeName}" on-chain via SevaPay! 🪔\n` +
      `Check out my verified Soulbound Seva Certificate here: ${link}\n\n#SevaPay #OnChainSeva #Base Sepolia`
    );
    window.open(`https://wa.me/?text=${msg}`, "_blank");
  };

  return (
    <div
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        borderRadius: "20px",
        border: "2px solid var(--ink)",
        boxShadow: hover ? "8px 8px 0 var(--saffron)" : "var(--shadow-brutal)",
        transform: hover ? "translateY(-6px)" : "translateY(0)",
        transition: "all 0.3s var(--ease-spring)",
        overflow: "hidden",
        background: "var(--cream-warm)",
        position: "relative",
      }}
    >
      {/* Background technical Grid */}
      <div className="editorial-grid" style={{ opacity: 0.15 }} />

      {/* Decorative Outer Margin Grid Padding */}
      <div
        style={{
          margin: 12,
          border: "1.5px solid var(--ink)",
          padding: "24px 20px",
          background: "var(--cream)",
          position: "relative",
        }}
      >
        {/* Certificate Heading */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <span className="font-display" style={{ fontSize: 9, fontWeight: 800, letterSpacing: "0.2em", textTransform: "uppercase", color: "var(--ink)" }}>
            SEVA CERTIFICATE
          </span>
          <span className="font-display" style={{ fontSize: 8, fontWeight: 800, background: "var(--ink)", color: "var(--cream)", padding: "2px 8px" }}>
            #{tokenId}
          </span>
        </div>

        {/* Diya motif */}
        <div style={{ fontSize: 24, textAlign: "center", marginBottom: 12, filter: "drop-shadow(1px 1px 0 var(--ink))" }}>🪔</div>

        {/* Donor Details */}
        <div style={{ textAlign: "center", marginBottom: 16 }}>
          <div className="font-display" style={{ fontSize: 9, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 4 }}>
            Granted To
          </div>
          <span className="font-display" style={{ fontSize: 11, fontWeight: 800, color: "var(--ink)", border: "1px solid var(--ink)", padding: "4px 10px", background: "var(--cream-warm)", borderRadius: 6 }}>
            {truncateAddress(cert.donor)}
          </span>
        </div>

        {/* Amount */}
        <div style={{ textAlign: "center", marginBottom: 16 }}>
          <div className="font-editorial" style={{ fontSize: 22, color: "var(--saffron)", fontWeight: 400 }}>
            Seva Value
          </div>
          <h2 className="font-display" style={{ fontSize: 32, fontWeight: 900, color: "var(--ink)", lineHeight: 1.1 }}>
            {formatUSD(Number(cert.amountUSD))}
          </h2>
          <p className="font-body-bold" style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 2 }}>
            → {cert.causeName}
          </p>
        </div>

        {/* Blessing */}
        <p
          className="font-editorial"
          style={{
            fontSize: 13,
            color: "var(--text-muted)",
            textAlign: "center",
            lineHeight: 1.45,
            borderTop: "1.5px dashed var(--ink)",
            paddingTop: 14,
            margin: 0,
          }}
        >
          "{blessing}"
        </p>
      </div>

      {/* Card footer details & buttons */}
      <div style={{ padding: "0 24px 24px", position: "relative", zIndex: 2 }}>
        <div style={{
          display: "flex", justifyContent: "space-between",
          fontSize: 11, color: "var(--text-muted)",
          marginBottom: "16px",
          fontWeight: 700,
          fontFamily: "var(--font-display)"
        }}>
          <span>📅 {date}</span>
          <span>⛓️ BASE SEPOLIA</span>
        </div>

        {/* Share & BaseScan Actions */}
        <div style={{ display: "flex", gap: "10px" }}>
          <button
            onClick={shareWhatsApp}
            id={`share-cert-${tokenId}`}
            className="btn-brutal-primary"
            style={{
              flex: 1,
              fontSize: 12,
              padding: "0.6rem 0.8rem",
              borderRadius: "10px",
              background: "#22c55e",
              borderColor: "var(--ink)",
              boxShadow: "2px 2px 0 var(--ink)",
            }}
          >
            📲 Share
          </button>
          <a
            href={baseScanUrl(tokenId)}
            target="_blank"
            rel="noreferrer"
            className="btn-brutal-secondary"
            style={{
              flex: 1,
              fontSize: 11,
              padding: "0.6rem 0.8rem",
              borderRadius: "10px",
              textDecoration: "none",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "2px 2px 0 var(--ink)",
            }}
          >
            🔗 Explorer
          </a>
        </div>
      </div>
    </div>
  );
}

/* ── Skeleton Card Redesign ── */
function SkeletonCard() {
  return (
    <div style={{
      borderRadius: "20px",
      border: "2px solid var(--ink)",
      overflow: "hidden",
      background: "var(--cream-warm)",
      boxShadow: "var(--shadow-brutal)",
      padding: "24px",
    }}>
      <div className="shimmer-brutal" style={{ height: 180, borderRadius: 12, marginBottom: 16 }} />
      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        <div className="shimmer-brutal" style={{ height: 14, borderRadius: 6 }} />
        <div className="shimmer-brutal" style={{ height: 14, width: "60%", borderRadius: 6 }} />
        <div className="shimmer-brutal" style={{ height: 44, borderRadius: 10, marginTop: 8 }} />
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   MY SEVA DASHBOARD MAIN PAGE
   ═══════════════════════════════════════════════════════════════ */
export default function MySeva() {
  const { address, isConnected } = useAccount();
  const publicClient = usePublicClient();
  const [certs, setCerts]     = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState(null);

  useEffect(() => {
    if (!isConnected || !address || !publicClient) return;
    setLoading(true);
    setError(null);

    const load = async () => {
      try {
        if (CONTRACT_ADDRESS === "0x0000000000000000000000000000000000000000") {
          setTimeout(() => {
            const stored = JSON.parse(localStorage.getItem("mock_certs") || "[]");
            const parsed = stored.map(s => ({
              tokenId: s.tokenId,
              cert: {
                ...s.cert,
                amountUSD: BigInt(s.cert.amountUSD),
                timestamp: BigInt(s.cert.timestamp),
              },
            })).reverse();
            setCerts(parsed);
            setLoading(false);
          }, 900);
          return;
        }

        const balance = await publicClient.readContract({
          address: CONTRACT_ADDRESS, abi: SEVA_CERTIFICATE_ABI,
          functionName: "balanceOf", args: [address],
        });
        const total = Number(balance);
        const ids   = await Promise.all(
          Array.from({ length: total }, (_, i) =>
            publicClient.readContract({
              address: CONTRACT_ADDRESS, abi: SEVA_CERTIFICATE_ABI,
              functionName: "tokenOfOwnerByIndex",
              args: [address, BigInt(i)],
            })
          )
        );
        const certData = await Promise.all(
          ids.map((id) =>
            publicClient.readContract({
              address: CONTRACT_ADDRESS, abi: SEVA_CERTIFICATE_ABI,
              functionName: "getCertificate", args: [id],
            }).then((cert) => ({ tokenId: id.toString(), cert }))
          )
        );
        setCerts(certData.reverse());
      } catch (err) {
        console.error(err);
        setError("Failed to load certificates. Check your connection.");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [address, isConnected, publicClient]);

  /* ── NOT CONNECTED VIEW Redesign ── */
  if (!isConnected) {
    return (
      <div
        className="editorial-canvas"
        style={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "2rem",
          background: "var(--cream)",
        }}
      >
        <div className="editorial-grid" />
        
        <div
          style={{
            width: "100%",
            maxWidth: 460,
            background: "var(--cream-warm)",
            borderRadius: "24px",
            border: "2px solid var(--ink)",
            boxShadow: "var(--shadow-brutal-lg)",
            padding: "4rem 2.5rem 3.5rem",
            textAlign: "center",
            position: "relative",
            zIndex: 1,
          }}
        >
          {/* Internal Grid overlay */}
          <div className="editorial-grid" style={{ opacity: 0.1 }} />

          {/* Icon frame */}
          <div style={{
            width: 72,
            height: 72,
            borderRadius: "16px",
            background: "var(--cream)",
            border: "2px solid var(--ink)",
            boxShadow: "3px 3px 0 var(--saffron)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 32,
            margin: "0 auto 24px",
          }}>
            📜
          </div>

          <h1
            className="font-display"
            style={{
              fontSize: "clamp(1.7rem, 4vw, 2.2rem)",
              fontWeight: 800,
              color: "var(--ink)",
              letterSpacing: "-0.025em",
              lineHeight: 1.2,
              marginBottom: 12,
            }}
          >
            My Seva <span className="font-editorial">Certificates</span>
          </h1>

          <p
            className="font-body-med"
            style={{
              fontSize: 14,
              color: "var(--text-muted)",
              marginBottom: 28,
              lineHeight: 1.6,
            }}
          >
            Connect your wallet to retrieve your permanent, gasless Seva Certificate NFTs on-chain 🙏
          </p>

          {/* Benefits index list */}
          <div style={{
            background: "var(--cream)",
            border: "1.5px solid var(--ink)",
            borderRadius: "16px",
            padding: "1.25rem",
            marginBottom: 28,
            display: "flex",
            flexDirection: "column",
            gap: "12px",
            textAlign: "left",
            boxShadow: "2px 2px 0 var(--ink)"
          }}>
            {[
              { icon: "🖼️", text: "Soulbound NFT Certificate ledger" },
              { icon: "📲", text: "One-click share directly to WhatsApp" },
              { icon: "🔗", text: "Verified ledger logs on Base Sepolia" },
            ].map((b) => (
              <div key={b.text} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <span style={{
                  width: 28,
                  height: 28,
                  borderRadius: "6px",
                  flexShrink: 0,
                  background: "var(--cream-warm)",
                  border: "1px solid var(--ink)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 14,
                  boxShadow: "1px 1px 0 var(--ink)"
                }}>{b.icon}</span>
                <span className="font-body-bold" style={{ fontSize: 12, color: "var(--ink)" }}>{b.text}</span>
              </div>
            ))}
          </div>

          {/* Connected Button Container Center alignment */}
          <div style={{ display: "inline-flex", justifyContent: "center", width: "100%" }}>
            <ConnectButton label="Connect Wallet 🙏" />
          </div>
        </div>
      </div>
    );
  }

  /* ── CONNECTED VIEW Redesign ── */
  return (
    <div style={{ width: "100%", background: "var(--cream)" }}>

      {/* Hero section */}
      <section
        className="editorial-canvas"
        style={{
          width: "100%",
          borderBottom: "2px solid var(--ink)",
          padding: "clamp(6.5rem, 12vh, 8.5rem) 0 clamp(3rem, 5vw, 4.5rem)",
          textAlign: "center",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div className="editorial-grid" />
        <div style={{
          position: "absolute",
          bottom: -60,
          right: "10%",
          width: 240,
          height: 240,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(249,115,22,0.06) 0%, transparent 70%)",
          pointerEvents: "none",
        }} />

        <div className="container" style={{ position: "relative" }}>
          <div className="section-label" style={{ margin: "0 auto 20px" }}>📜 Seva Ledger Directory</div>
          <h1
            className="font-display"
            style={{
              fontSize: "clamp(2rem, 5vw, 3.4rem)",
              fontWeight: 800,
              color: "var(--ink)",
              letterSpacing: "-0.025em",
              lineHeight: 1.1,
              marginBottom: 14,
            }}
          >
            My Soulbound <span className="font-editorial">Seva Ledger</span>
          </h1>
          
          <p className="font-body-med" style={{ fontSize: 13, color: "var(--text-muted)" }}>
            Wallet:{" "}
            <span style={{ fontFamily: "monospace", fontWeight: 800, color: "var(--ink)", borderBottom: "1px dashed var(--ink)" }}>
              {truncateAddress(address)}
            </span>
            {" · "}
            <span className="text-highlight-orange" style={{ fontWeight: 800, textTransform: "uppercase", fontSize: 11, letterSpacing: "0.02em" }}>
              {certs.length} certificate{certs.length !== 1 ? "s" : ""} secured
            </span>
          </p>
        </div>
      </section>

      {/* Content grid */}
      <section
        className="editorial-canvas"
        style={{
          width: "100%",
          padding: "clamp(3rem, 6vw, 4.5rem) 0 clamp(4rem, 8vw, 6rem)",
          position: "relative",
        }}
      >
        <div className="editorial-grid" />
        <div className="container" style={{ position: "relative", zIndex: 1 }}>

          {/* Skeletons Loader */}
          {loading && (
            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
              gap: "var(--gap-grid)",
            }}>
              {[1, 2, 3].map(i => <SkeletonCard key={i} />)}
            </div>
          )}

          {/* Error Banner */}
          {error && (
            <div style={{
              maxWidth: 480,
              margin: "0 auto",
              textAlign: "center",
              padding: "4rem 2rem",
              borderRadius: "20px",
              background: "var(--cream-warm)",
              border: "2px solid var(--ink)",
              boxShadow: "var(--shadow-brutal)",
            }}>
              <div style={{ fontSize: 44, marginBottom: 16 }}>⚠️</div>
              <p className="font-display" style={{ color: "#EF4444", fontSize: 13, fontWeight: 800 }}>{error}</p>
            </div>
          )}

          {/* Empty state connect CTA */}
          {!loading && !error && certs.length === 0 && (
            <div style={{
              maxWidth: 440,
              margin: "0 auto",
              textAlign: "center",
              padding: "5rem 2rem",
            }}>
              <div style={{
                width: 80,
                height: 80,
                borderRadius: "20px",
                background: "var(--cream-warm)",
                border: "2px solid var(--ink)",
                boxShadow: "3px 3px 0 var(--saffron)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 36,
                margin: "0 auto 24px",
              }}>
                🙏
              </div>
              <h2
                className="font-display"
                style={{
                  fontSize: "1.8rem",
                  fontWeight: 800,
                  color: "var(--ink)",
                  marginBottom: 12,
                  letterSpacing: "-0.02em",
                }}
              >
                No certificates yet
              </h2>
              <p
                className="font-body-med"
                style={{
                  fontSize: 14,
                  color: "var(--text-muted)",
                  marginBottom: 28,
                  lineHeight: 1.65,
                }}
              >
                Start your acts of giving! Contribute to verified seva funds gaslessly and receive your soulbound NFT certificates.
              </p>
              
              <a
                href="/causes"
                className="btn-brutal-primary"
                style={{ textDecoration: "none", fontSize: 13 }}
              >
                🪔 Start Donating
              </a>
            </div>
          )}

          {/* Certificates grid */}
          {!loading && certs.length > 0 && (
            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
              gap: "var(--gap-grid)",
            }}>
              {certs.map(({ tokenId, cert }) => (
                <CertCard key={tokenId} tokenId={tokenId} cert={cert} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
