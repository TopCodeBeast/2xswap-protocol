import { HardhatUserConfig } from "hardhat/config";
import "@nomicfoundation/hardhat-toolbox";
import "hardhat-gas-reporter";

// Optional: Load environment variables if dotenv is available
try {
  require("dotenv").config();
} catch (e) {
  // dotenv is optional
}

const config: HardhatUserConfig = {
  solidity: {
    version: "0.8.20",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
      },
    },
  },
  gasReporter: {
    enabled: process.env.REPORT_GAS === "true",
    currency: "USD",
    coinmarketcap: process.env.COINMARKETCAP_API_KEY || "",
    showTimeSpent: true,
    showMethodSig: true,
    onlyCalledMethods: false,
  },
};

export default config;
