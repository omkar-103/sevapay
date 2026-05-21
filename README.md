# 🪔 SevaPay — Modern Gasless Philanthropy for India

> **A Cinematic, Brutal-Minimal Web3 Philanthropy Platform built on Base L2, powered by UGF gasless relayers and beautifully designed with Swiss editorial aesthetics.**

---

## ✦ The Vision: Web3 + Spiritual Seva combined together

SevaPay transforms charity by converting donations into permanent, on-chain digital monuments of good karma. By pairing **Base Sepolia blockchain** with a **Brutal-Minimal Editorial design system**, SevaPay creates an experience that feels like a premium luxury agency, a high-end Web3 startup, and a traditional Indian seva platform combined together. 

Best of all, donors **never need to buy ETH or pay gas fees**. Sponsored by the **Universal Gas Forwarder (UGF)** network, users can sign to donate mock stablecoins directly with zero transaction friction, instantly minting custom soulbound NFT certificates.

---

## 🎨 Design System: Brutal-Minimal Editorial Aesthetic

The platform's frontend has been completely redesigned using a strict, stable, and center-aligned layout architecture:

* **Typography**: Primary UI utilizes the futuristic technical font **Neue Machina** (`ss01` and `ss02` variants) paired with elegant **Instrument Serif** italics for luxury editorial styling.
* **Stable Central Containers**: Enforces a strict `max-width: 1440px` wrapper with horizontal `margin: 0 auto` and dynamic pad offsets (`clamp(1rem, 3.5vw, 3rem)`) ensuring no left-heavy drift.
* **Controlled Asymmetry**: Interactive widgets tilted dynamically on desktop using lightweight CSS animations (`floatCard`), stacking cleanly into mobile-first vertical card grids on smaller viewports.
* **Tactile Paper Textures**: High-contrast off-white colors, blueprints graph gridlines (`.editorial-grid`), pure CSS fractals SVG noise overlays (`.grain-overlay`), and saffron (`#F97316`) highlights.
* **Spiritual Motif Integration**: Task-oriented symbols like traditional Sanskrit character delimiters (`ॐ`), pulsating animated diya flame pulses (`🪔`), and traditional blessings.

---

## 🏗️ Technical Stack

| Layer | Technology |
|---|---|
| **Frontend UI** | React 19 + Vite 8 + Vanilla CSS Custom Design Tokens |
| **Styling** | TailwindCSS v4 Custom `@theme` Configuration |
| **Web3 Connection** | RainbowKit + wagmi v2 + viem |
| **Gasless Relay** | **@tychilabs/react-ugf** (Universal Gas Forwarder) |
| **Blockchain** | Base Sepolia Testnet (Chain ID: `84532`) |
| **Smart Contract** | Solidity 0.8.20 + Hardhat |
| **NFT Receipt** | Soulbound ERC-721 Token (On-Chain metadata & SVG graphics) |

---

## 📜 Soulbound Smart Contract (Base Sepolia)

The platform interacts with a fully deployed ERC-721 Soulbound Certificate contract. You can configure the address inside your frontend environmental files.

* **SevaCertificate Address**: `0x0000000000000000000000000000000000000000` *(Or set to zero-address to trigger UGF mock demo modes)*
* **Explorer Logs**: [BaseScan Explorer Tracker](https://sepolia.basescan.org/address/0x0000000000000000000000000000000000000000)

---

## ⛽ How UGF Powers Gasless Philanthropy

The **Universal Gas Forwarder (UGF)** protocol bypasses traditional Web3 user friction (e.g. keeping native ETH in a wallet for gas):

```
User enters custom donation value
        │
        ▼
1. getQuote()  ─────────────────────────────────────────────
   Pre-calculates on-chain call parameters, gas cost estimation
   and UGF deadlines. Returns estimate gas sponsored quote.
        │
        ▼
2. settle()  ───────────────────────────────────────────────
   Prompts wallet connection to sign an EIP-712 offline message.
   Bypasses native transactions — secure signature authorize payload.
        │
        ▼
3. execute()  ──────────────────────────────────────────────
   Relayers automatically pack signature data, sponsoring the ETH gas,
   and execute on-chain minting on Base Sepolia.
        │
        ▼
4. getStatus() polling  ────────────────────────────────────
   Frontend monitors relayer confirmations dynamically. On success,
   retrieves the minted Token ID and triggers confetti.
```

---

## 🚀 Installation & Running Locally

Follow these quick steps to download, install, and run SevaPay on your machine:

### 1. Prerequisites
Make sure you have [Node.js](https://nodejs.org/) (v18+) and npm installed.

### 2. Download and Extract / Clone
Clone the repository:
```bash
git clone https://github.com/omkar-103/sevapay.git
cd sevapay
```

### 3. Install Dependencies
SevaPay is divided into the Solidity smart contract and the Vite React frontend:

**Frontend Setup**:
```bash
cd frontend
npm install
```

**Smart Contract Setup**:
```bash
cd ../contracts
npm install
```

### 4. Set Environment Configurations
Create local environment files to hold your project keys:

**Frontend Configuration (`frontend/.env`)**:
```env
# RainbowKit / WalletConnect Cloud Key
VITE_WALLETCONNECT_PROJECT_ID=your_reown_project_id

# Contract address on Base Sepolia
VITE_CONTRACT_ADDRESS=0x0000000000000000000000000000000000000000

# Optional UGF API key configurations
VITE_UGF_API_KEY=your_ugf_key
```

**Contracts Configuration (`contracts/.env`)**:
```env
DEPLOYER_PRIVATE_KEY=your_metamask_private_key
BASE_SEPOLIA_RPC=https://sepolia.base.org
BASESCAN_API_KEY=your_basescan_key
```

### 5. Launch the Local Dev Server
Run the Vite development hot-reload server:
```bash
cd ../frontend
npm run dev
```
Open your browser and navigate to: **`http://localhost:5173`**

---

## 🛸 Building for Production

Compile, minify, and treeshake the assets for maximum speed and SEO optimization:

```bash
npm run build
```

This triggers Vite 8's procedural code-splitting configured in [vite.config.js](file:///c:/Users/HP/Desktop/sevapay/frontend/vite.config.js):
- **`wallet-core.js`**: Dynamic chunk for Web3 layers (`@rainbow-me/rainbowkit`, `wagmi`, `viem`).
- **`react-vendor.js`**: Core UI renderers (`react`, `react-dom`, `react-router-dom`).

To review a compiled preview:
```bash
npm run preview
```

---

## 📱 Platform Showcase & Navigation

### 1. 🪔 Home Canvas
- Hero with clamp-scaled editorial typography and technical rotating mandalas.
- Statically aligned live certificates metric tracking on-chain transactions in real-time.
- Multi-step visual how-it-works, partner integration logs, and India philanthropic opportunities.

### 2. 🏛️ Curated exhibition Gallery (`/causes`)
- Comprehensive overview of all 5 verified seva channels.
- Interactive filter chips for customized categories (Temples, Relief, Child Education).
- Precise fundraising trackers detailing percentage limits and amounts to raise.

### 3. 📜 My Seva Ledger (`/my-seva`)
- Custom connected dashboard rendering digital soulbound certificate NFTs.
- Beautiful graphical card boxes with on-chain SVG graphic render previews, serial tags, and localized date logs.
- Direct share button targeting instant WhatsApp integration with text templates.

### 4. 🏆 Leaderboard Standings (`/leaderboard`)
- Centered leaderboard display highlighting total contributors.
- Post-modern podium wireframes with asymmetric stand colors for Gold, Silver, and Bronze ranks.
- Row lists with horizontal sliding hover motions and detailed total transaction counters.

---

## 🔐 Compliance & Security

* **Soulbound NFT Restriction**: The contract overrides all standard update hooks (`_update()`), preventing transfers, trades, or secondary sales. Your good deeds are forever locked to your address.
* **Gas Relayer Security**: UGF relays all signatures with replay protection, maintaining strict deadline limits.
* **Secured Variables**: Environmental keys, deployer seeds, and API secrets are fully ignored using `.gitignore`, keeping the codebase secure and production-ready.

---

## 📄 License

This project is licensed under the **MIT License**. Build, modify, and spread Seva forever! 🙏
