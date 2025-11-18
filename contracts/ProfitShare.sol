// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title ProfitShare
 * @notice Library for calculating A/B profit-share ratios from pool utilization
 * @dev All values use 1e18 fixed-point precision. This library implements a piecewise
 *      profit-sharing model that adjusts the split between parties A and B based on
 *      pool utilization thresholds.
 */
library ProfitShare {
    // 1.0 in 1e18 precision
    uint256 internal constant ONE_HUNDRED_PERCENT = 1e18;

    // Utilization thresholds (in 1e18 precision)
    // 0% to <90%   → Normal
    // 90% to <92%  → Pre-Stress
    // 92% to <94%  → Overload
    // >= 94%       → Critical
    uint256 internal constant THRESHOLD_90_PERCENT = 0.9e18;  // 90%
    uint256 internal constant THRESHOLD_92_PERCENT = 0.92e18; // 92%
    uint256 internal constant THRESHOLD_94_PERCENT = 0.94e18; // 94%

    // A/B splits in 1e18 precision
    // Normal range (0-90%): 80% A, 20% B
    uint256 internal constant NORMAL_SHARE_A = 0.8e18;
    uint256 internal constant NORMAL_SHARE_B = 0.2e18;

    // Pre-Stress range (90-92%): 70% A, 30% B
    uint256 internal constant PRE_STRESS_SHARE_A = 0.7e18;
    uint256 internal constant PRE_STRESS_SHARE_B = 0.3e18;

    // Overload range (92-94%): 60% A, 40% B
    uint256 internal constant OVERLOAD_SHARE_A = 0.6e18;
    uint256 internal constant OVERLOAD_SHARE_B = 0.4e18;

    // Critical range (94%+): 50% A, 50% B
    uint256 internal constant CRITICAL_SHARE_A = 0.5e18;
    uint256 internal constant CRITICAL_SHARE_B = 0.5e18;

    /**
     * @notice Calculates profit share split between A and B based on utilization
     * @param utilization Pool utilization in 1e18 precision (0 = 0%, 1e18 = 100%)
     * @return shareA Share for party A in 1e18 precision
     * @return shareB Share for party B in 1e18 precision
     * @dev Returns shares that always sum to 1e18
     */
    function calculateProfitShare(uint256 utilization)
        internal
        pure
        returns (uint256 shareA, uint256 shareB)
    {
        // Normal range: 0% to <90%
        if (utilization < THRESHOLD_90_PERCENT) {
            shareA = NORMAL_SHARE_A;
            shareB = NORMAL_SHARE_B;
        }
        // Pre-Stress range: 90% to <92%
        else if (utilization < THRESHOLD_92_PERCENT) {
            shareA = PRE_STRESS_SHARE_A;
            shareB = PRE_STRESS_SHARE_B;
        }
        // Overload range: 92% to <94%
        else if (utilization < THRESHOLD_94_PERCENT) {
            shareA = OVERLOAD_SHARE_A;
            shareB = OVERLOAD_SHARE_B;
        }
        // Critical range: 94% and above
        else {
            shareA = CRITICAL_SHARE_A;
            shareB = CRITICAL_SHARE_B;
        }

        // Invariant: all (shareA, shareB) pairs sum to ONE_HUNDRED_PERCENT (1e18) by construction.
    }
}
