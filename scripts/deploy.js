const { ethers } = require("hardhat");

async function main() {
  console.log("Deploying SpamRacer contract to Monad testnet...");

  const SpamRacer = await ethers.getContractFactory("SpamRacer");
  const spamRacer = await SpamRacer.deploy();

  await spamRacer.waitForDeployment();

  const address = await spamRacer.getAddress();
  console.log("SpamRacer deployed to:", address);
  console.log("\nAdd this to your .env file:");
  console.log(`NEXT_PUBLIC_CONTRACT_ADDRESS=${address}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
