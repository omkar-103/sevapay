// Hardcoded causes for demo — each maps to a recipient address on Base Sepolia
export const CAUSES = [
  {
    id: "kedarnath",
    name: "Kedarnath Restoration Fund",
    category: "Temple",
    description: "Support the ongoing restoration of Kedarnath temple after devastating floods",
    emoji: "⛰️",
    color: "#FF6B00",
    recipient: "0x1234567890123456789012345678901234567891",
    goal: 50000, // USD cents × 100 = $500
    raised: 32400,
    image: "kedarnath",
    tags: ["temple", "heritage", "restoration"],
  },
  {
    id: "kerala-flood",
    name: "Kerala Flood Relief 2025",
    category: "Relief",
    description: "Emergency aid for families affected by monsoon floods across Kerala",
    emoji: "🌊",
    color: "#1A6B8B",
    recipient: "0x2345678901234567890123456789012345678902",
    goal: 100000,
    raised: 67800,
    image: "kerala",
    tags: ["relief", "emergency", "families"],
  },
  {
    id: "girl-scholarship",
    name: "Girl Child Scholarship — Rajasthan",
    category: "Education",
    description: "Fund education for underprivileged girls in rural Rajasthan",
    emoji: "📚",
    color: "#6B008B",
    recipient: "0x3456789012345678901234567890123456789003",
    goal: 75000,
    raised: 41200,
    image: "scholarship",
    tags: ["education", "girls", "scholarship"],
  },
  {
    id: "varanasi-ghat",
    name: "Varanasi Ghat Seva",
    category: "Temple",
    description: "Maintenance and cleanliness of sacred Varanasi ghats — a sacred duty",
    emoji: "🏛️",
    color: "#8B5A00",
    recipient: "0x4567890123456789012345678901234567890004",
    goal: 30000,
    raised: 19600,
    image: "varanasi",
    tags: ["temple", "seva", "heritage"],
  },
  {
    id: "anna-daan",
    name: "Anna Daan — Free Meals Initiative",
    category: "Relief",
    description: "Provide daily meals to 100 families in need across urban slums",
    emoji: "🍱",
    color: "#2D8B00",
    recipient: "0x5678901234567890123456789012345678900005",
    goal: 25000,
    raised: 18900,
    image: "annadaan",
    tags: ["relief", "food", "daily"],
  },
];

export const CATEGORIES = ["All", "Temple", "Relief", "Education"];

export const USD_TO_INR = 83;

export const PRESET_AMOUNTS = [100, 500, 1000, 2000]; // in cents

export const BLESSINGS = [
  "May your generosity return to you a thousandfold",
  "Om Shanti — your seva is recorded forever",
  "May the divine light of your giving illuminate your path",
  "Jai Ho! Your karma is written in the stars",
  "Your selfless act today sows seeds of prosperity",
  "May you be blessed with abundance as you have blessed others",
  "This seva will echo through eternity — Har Har Mahadev",
  "May Lakshmi shower her blessings upon your home",
  "Your giving heart reflects the divine — Om Namah Shivaya",
  "May every prayer you offer be answered — Jai Shri Ram",
];

export const formatUSD = (cents) => {
  return `$${(cents / 100).toFixed(2)}`;
};

export const formatINR = (cents) => {
  const rupees = (cents / 100) * USD_TO_INR;
  return `₹${rupees.toLocaleString("en-IN")}`;
};

export const truncateAddress = (addr) => {
  if (!addr) return "";
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
};

export const baseScanUrl = (tokenId) =>
  `https://sepolia.basescan.org/token/${import.meta.env.VITE_CONTRACT_ADDRESS}?a=${tokenId}`;

export const txScanUrl = (hash) =>
  `https://sepolia.basescan.org/tx/${hash}`;
