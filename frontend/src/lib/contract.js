// SevaCertificate ABI — only the functions/events we call from the frontend
export const SEVA_CERTIFICATE_ABI = [
  // Read
  {
    name: "totalSupply",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ type: "uint256" }],
  },
  {
    name: "totalDonationsByCause",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "cause", type: "string" }],
    outputs: [{ type: "uint256" }],
  },
  {
    name: "getCertificate",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "tokenId", type: "uint256" }],
    outputs: [
      {
        type: "tuple",
        components: [
          { name: "donor",         type: "address" },
          { name: "causeName",     type: "string"  },
          { name: "amountUSD",     type: "uint256" },
          { name: "timestamp",     type: "uint256" },
          { name: "blessingIndex", type: "uint8"   },
        ],
      },
    ],
  },
  {
    name: "tokenURI",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "tokenId", type: "uint256" }],
    outputs: [{ type: "string" }],
  },
  {
    name: "balanceOf",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "owner", type: "address" }],
    outputs: [{ type: "uint256" }],
  },
  {
    name: "tokenOfOwnerByIndex",
    type: "function",
    stateMutability: "view",
    inputs: [
      { name: "owner", type: "address" },
      { name: "index", type: "uint256" },
    ],
    outputs: [{ type: "uint256" }],
  },
  // Write
  {
    name: "mint",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [
      { name: "donor",     type: "address" },
      { name: "causeName", type: "string"  },
      { name: "amountUSD", type: "uint256" },
      { name: "blessing",  type: "string"  },
    ],
    outputs: [{ type: "uint256" }],
  },
  // Events
  {
    name: "DonationMade",
    type: "event",
    inputs: [
      { name: "donor",     type: "address", indexed: true  },
      { name: "causeName", type: "string",  indexed: false },
      { name: "amountUSD", type: "uint256", indexed: false },
      { name: "tokenId",   type: "uint256", indexed: true  },
    ],
  },
];

export const CONTRACT_ADDRESS =
  import.meta.env.VITE_CONTRACT_ADDRESS || "0x0000000000000000000000000000000000000000";
