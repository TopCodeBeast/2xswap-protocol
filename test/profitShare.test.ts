import { expect } from "chai";
import { ethers } from "hardhat";
import type { ProfitShareMock } from "../typechain-types";

describe("ProfitShare", function () {
  let profitShare: ProfitShareMock;

  const ONE_HUNDRED_PERCENT = ethers.parseEther("1.0");

  before(async () => {
    const ProfitShareMockFactory = await ethers.getContractFactory("ProfitShareMock");
    profitShare = (await ProfitShareMockFactory.deploy()) as ProfitShareMock;
    await profitShare.waitForDeployment();
  });

  /**
   * Helper function to test profit share calculation
   * @param utilStr Utilization as string (e.g., "0.5" for 50%)
   * @param expectedA Expected share A as string (e.g., "0.8" for 80%)
   * @param expectedB Expected share B as string (e.g., "0.2" for 20%)
   */
  async function expectShares(utilStr: string, expectedA: string, expectedB: string) {
    const utilization = ethers.parseEther(utilStr);
    const [shareA, shareB] = await profitShare.calculate(utilization);

    const expectedShareA = ethers.parseEther(expectedA);
    const expectedShareB = ethers.parseEther(expectedB);

    // Check exact A/B split
    expect(shareA).to.equal(expectedShareA, `ShareA mismatch for ${utilStr}% utilization`);
    expect(shareB).to.equal(expectedShareB, `ShareB mismatch for ${utilStr}% utilization`);

    // Check A + B == 1e18 (invariant)
    const sum = shareA + shareB;
    expect(sum).to.equal(ONE_HUNDRED_PERCENT, `Shares must sum to 1e18 for ${utilStr}% utilization`);
  }

  // Test 1: 0% utilization (Normal range)
  it("Should return 80:20 split for 0% utilization", async () => {
    await expectShares("0", "0.8", "0.2");
  });

  // Test 2: 50% utilization (Normal range)
  it("Should return 80:20 split for 50% utilization", async () => {
    await expectShares("0.5", "0.8", "0.2");
  });

  // Test 3: 89% utilization (Normal range, just below threshold)
  it("Should return 80:20 split for 89% utilization (just below 90% threshold)", async () => {
    await expectShares("0.89", "0.8", "0.2");
  });

  // Test 4: 89.99% utilization (Normal range, edge case)
  it("Should return 80:20 split for 89.99% utilization (edge case)", async () => {
    await expectShares("0.8999", "0.8", "0.2");
  });

  // Test 5: 90% utilization (Pre-Stress range boundary)
  it("Should return 70:30 split for 90% utilization (boundary into Pre-Stress)", async () => {
    await expectShares("0.90", "0.7", "0.3");
  });

  // Test 6: 91% utilization (Pre-Stress range)
  it("Should return 70:30 split for 91% utilization (inside Pre-Stress range)", async () => {
    await expectShares("0.91", "0.7", "0.3");
  });

  // Test 7: 91.99% utilization (Pre-Stress range, edge case)
  it("Should return 70:30 split for 91.99% utilization (edge case)", async () => {
    await expectShares("0.9199", "0.7", "0.3");
  });

  // Test 8: 92% utilization (Overload range boundary)
  it("Should return 60:40 split for 92% utilization (boundary into Overload)", async () => {
    await expectShares("0.92", "0.6", "0.4");
  });

  // Test 9: 93% utilization (Overload range)
  it("Should return 60:40 split for 93% utilization (inside Overload range)", async () => {
    await expectShares("0.93", "0.6", "0.4");
  });

  // Test 10: 93.99% utilization (Overload range, edge case)
  it("Should return 60:40 split for 93.99% utilization (edge case)", async () => {
    await expectShares("0.9399", "0.6", "0.4");
  });

  // Test 11: 94% utilization (Critical range boundary)
  it("Should return 50:50 split for 94% utilization (Critical threshold)", async () => {
    await expectShares("0.94", "0.5", "0.5");
  });

  // Test 12: 95% utilization (Critical range)
  it("Should return 50:50 split for 95% utilization", async () => {
    await expectShares("0.95", "0.5", "0.5");
  });

  // Test 13: 100% utilization (Critical range)
  it("Should return 50:50 split for 100% utilization", async () => {
    await expectShares("1.0", "0.5", "0.5");
  });

  // Test 14: Gas report test - multiple calls
  it("Should handle multiple utilization values correctly", async () => {
    const testCases = [
      { util: "0", expectedA: "0.8", expectedB: "0.2" },
      { util: "0.5", expectedA: "0.8", expectedB: "0.2" },
      { util: "0.91", expectedA: "0.7", expectedB: "0.3" },
      { util: "0.93", expectedA: "0.6", expectedB: "0.4" },
      { util: "1.0", expectedA: "0.5", expectedB: "0.5" },
    ];

    for (const testCase of testCases) {
      await expectShares(testCase.util, testCase.expectedA, testCase.expectedB);
    }
  });

  // Test 15: Verify invariant holds for all ranges
  it("Should maintain invariant (shareA + shareB == 1e18) for all utilization values", async () => {
    const utilizations = [
      "0",
      "0.25",
      "0.5",
      "0.75",
      "0.89",
      "0.8999",
      "0.90",
      "0.91",
      "0.9199",
      "0.92",
      "0.93",
      "0.9399",
      "0.94",
      "0.95",
      "0.99",
      "1.0",
    ];

    for (const utilStr of utilizations) {
      const utilization = ethers.parseEther(utilStr);
      const [shareA, shareB] = await profitShare.calculate(utilization);
      const sum = shareA + shareB;
      expect(sum).to.equal(
        ONE_HUNDRED_PERCENT,
        `Invariant violated for ${utilStr}% utilization: shareA + shareB = ${sum.toString()} != 1e18`
      );
    }
  });
});
