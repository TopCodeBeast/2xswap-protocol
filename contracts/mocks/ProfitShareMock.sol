// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {ProfitShare} from "../ProfitShare.sol";

/// @dev Thin wrapper to expose the internal library function for tests & gas reports.
contract ProfitShareMock {
    function calculate(uint256 utilization)
        external
        pure
        returns (uint256 shareA, uint256 shareB)
    {
        return ProfitShare.calculateProfitShare(utilization);
    }
}
