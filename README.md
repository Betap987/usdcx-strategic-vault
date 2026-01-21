# USDCx Strategic Vault

> A smart vault for USDCx on Stacks with predefined yield strategies

Built for the **USDCx on Stacks Builder Challenge** (Jan 19–25, 2026)

[![Tests](https://img.shields.io/badge/tests-10%2F10%20passing-success)](./tests/vault.test.ts)
[![Clarity](https://img.shields.io/badge/clarity-v2-blue)](https://clarity-lang.org/)
[![License](https://img.shields.io/badge/license-MIT-green)](./LICENSE)

---

## 🎯 What is this?

**USDCx Strategic Vault** is a smart contract that makes Stacks an attractive destination for USDCx capital flowing from Ethereum via Circle's xReserve bridge.

Instead of just *bridging and holding*, users can deposit USDCx into strategy-based vaults that offer clear, predictable yield paths optimized specifically for stablecoins.

---

## 🚀 Key Features

### ✅ Three Predefined Strategies

| Strategy | Risk | Est. APY | Use Case |
|--------|------|----------|---------|
| **HOLD** | None | 0% | Capital preservation |
| **CONSERVATIVE** | Low | 4% | Stable lending yield |
| **GROWTH** | Medium | 10% | Liquidity provision |

### ✅ Core Functionality

- Deposit & withdraw USDCx anytime
- Emergency withdraw (single transaction)
- Strategy switching by admin
- Real-time TVL tracking
- Event emission for indexers

---

## 🏗️ Architecture

### Cross-Chain Capital Flow

