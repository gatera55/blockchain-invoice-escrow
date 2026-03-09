import hre from "hardhat";

async function main() {
  console.log("Deploying InvoicePaymentAssurance contract...");

  // Get the contract factory
  const InvoicePaymentAssurance = await hre.ethers.getContractFactory("InvoicePaymentAssurance");

  // Deploy the contract
  const invoicePayment = await InvoicePaymentAssurance.deploy();

  await invoicePayment.waitForDeployment();

  const address = await invoicePayment.getAddress();
  
  console.log(`✅ Contract deployed successfully!`);
  console.log(`📍 Contract Address: ${address}`);
  console.log(`\n⚠️ IMPORTANT: Copy this address and update your .env files!`);
  console.log(`\nbackend\\.env:`);
  console.log(`  CONTRACT_ADDRESS=${address}`);
  console.log(`\nfrontend\\.env:`);
  console.log(`  REACT_APP_CONTRACT_ADDRESS=${address}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
