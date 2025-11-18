# 2xSwap Protocol - Profit Share Implementation

This repository contains the implementation of the dynamic profit-sharing logic for the 2xSwap protocol, which determines the A/B split based on pool utilization.

## Overview

The `ProfitShare` library implements a piecewise profit-sharing model that adjusts the split between parties A and B based on pool utilization:

- **0-90% (Normal)**: 80% A, 20% B
- **90-92% (Pre-Stress)**: 70% A, 30% B
- **92-94% (Overload)**: 60% A, 40% B
- **94%+ (Critical)**: 50% A, 50% B

## Project Structure

```
.
├── contracts/
│   ├── ProfitShare.sol              # Main library with profit-sharing logic
│   └── mocks/
│       └── ProfitShareMock.sol      # Test helper to expose library function
├── test/
│   └── profitShare.test.ts          # Comprehensive TypeScript test suite
├── hardhat.config.ts                # Hardhat configuration with TypeScript
├── tsconfig.json                     # TypeScript configuration
├── package.json                      # Node.js dependencies
└── README.md                         # This file
```

## Requirements

- [Node.js](https://nodejs.org/) (v16 or higher recommended)
- [npm](https://www.npmjs.com/) or [yarn](https://yarnpkg.com/)
- Solidity ^0.8.20
- TypeScript ^5.4.0

## Installation

1. Install Node.js and npm (if not already installed)

2. Navigate to the project directory:
```bash
cd profit-share-hardhat-ts
```

3. Install dependencies:
```bash
npm install
```

## Quick Start & Verification

After installation, verify everything is working correctly:

```bash
npm install          
npm test            
npm run test:gas   
```

Expected output:
- **Installation**: Should complete without errors
- **Tests**: All 15 tests should pass
- **Gas Report**: Should show deployment costs and method gas usage

