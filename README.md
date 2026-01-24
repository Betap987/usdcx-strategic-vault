# USDCx Strategic Vault

> A smart vault for USDCx on Stacks with predefined yield strategies

Built for the **USDCx on Stacks Builder Challenge** (Jan 19–25, 2026)

[![Tests](https://img.shields.io/badge/tests-10%2F10%20passing-success)](./tests/vault.test.ts)
[![Clarity](https://img.shields.io/badge/clarity-v2-blue)](https://clarity-lang.org/)
[![License](https://img.shields.io/badge/license-MIT-green)](./LICENSE)

---
##  Hackathon MVP Notice

This project is a **hackathon MVP** showcasing a complete and production-ready
architecture for a **USDCx-based strategic vault on Stacks**.

### Current Status

-  Smart contract fully implemented in Clarity
-  10/10 unit tests passing (deposit, withdraw, strategies, emergency flows)
-  Frontend UI complete with wallet integration
-  Contract deployment to Stacks testnet pending (post-hackathon)

### Why is this a simulated demo?

For this hackathon, the focus is on **architecture, USDCx integration design,
and product vision**, rather than live deployment.

The smart contract is **fully tested and deployment-ready**.
Deploying to testnet is a straightforward next step once hackathon
submissions are completed.

> This approach prioritizes **safety, test coverage, and clarity of design**.
---

##  What is this?

**USDCx Strategic Vault** is a smart contract that makes Stacks an attractive destination for USDCx capital flowing from Ethereum via Circle's xReserve bridge.

Instead of just *bridging and holding*, users can deposit USDCx into strategy-based vaults that offer clear, predictable yield paths optimized specifically for stablecoins.

---

##  Key Features

###  Three Predefined Strategies

| Strategy | Risk | Est. APY | Use Case |
|--------|------|----------|---------|
| **HOLD** | None | 0% | Capital preservation |
| **CONSERVATIVE** | Low | 4% | Stable lending yield |
| **GROWTH** | Medium | 10% | Liquidity provision |

###  Core Functionality

- Deposit & withdraw USDCx anytime
- Emergency withdraw (single transaction)
- Strategy switching by admin
- Real-time TVL tracking
- Event emission for indexers

---

##  Architecture

### Cross-Chain Capital Flow

