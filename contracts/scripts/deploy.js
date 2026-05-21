import { createRequire } from "module";
import { writeFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const require = createRequire(import.meta.url);
const __dirname = dirname(fileURLToPath(import.meta.url));

async function main() {
  const hre = require("hardhat");
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying SevaCertificate with account:", deployer.address);
  console.log(
    "Account balance:",
    (await hre.ethers.provider.getBalance(deployer.address)).toString()
  );

  const SevaCertificate = await hre.ethers.getContractFactory("SevaCertificate");
  const contract = await SevaCertificate.deploy();
  await contract.waitForDeployment();

  const address = await contract.getAddress();
  console.log("✅ SevaCertificate deployed to:", address);
  console.log("🔗 BaseScan:", `https://sepolia.basescan.org/address/${address}`);

  // Save address for frontend
  const output = {
    address,
    network: "baseSepolia",
    chainId: 84532,
    deployedAt: new Date().toISOString(),
  };
  writeFileSync(
    join(__dirname, "../deployments.json"),
    JSON.stringify(output, null, 2)
  );
  console.log("📝 Saved to deployments.json");
  console.log(
    "\n👉 Now copy this into frontend/.env:\n",
    `VITE_CONTRACT_ADDRESS=${address}`
  );
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
