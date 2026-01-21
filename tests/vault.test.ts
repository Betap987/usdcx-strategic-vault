import { describe, expect, it } from "vitest";
import { Cl } from "@stacks/transactions";

// Cuentas de prueba
const accounts = simnet.getAccounts();
const deployer = accounts.get("deployer")!;
const wallet1 = accounts.get("wallet_1")!;
const wallet2 = accounts.get("wallet_2")!;

// Constantes de estrategias
const STRATEGY_HOLD = 0;
const STRATEGY_CONSERVATIVE = 1;
const STRATEGY_GROWTH = 2;

describe("USDCx Strategic Vault Tests", () => {

  it("Usuario puede depositar USDCx", () => {
    const { result } = simnet.callPublicFn(
      "vault",
      "deposit",
      [Cl.uint(1000)],
      wallet1
    );

    expect(result).toBeOk(Cl.bool(true));

    const balance = simnet.callReadOnlyFn(
      "vault",
      "get-user-balance",
      [Cl.principal(wallet1)],
      wallet1
    );

    expect(balance.result).toBeOk(Cl.uint(1000));
  });

  it("Usuario puede retirar USDCx", () => {
    simnet.callPublicFn(
      "vault",
      "deposit",
      [Cl.uint(1000)],
      wallet1
    );

    const { result } = simnet.callPublicFn(
      "vault",
      "withdraw",
      [Cl.uint(500)],
      wallet1
    );

    expect(result).toBeOk(Cl.bool(true));

    const balance = simnet.callReadOnlyFn(
      "vault",
      "get-user-balance",
      [Cl.principal(wallet1)],
      wallet1
    );

    expect(balance.result).toBeOk(Cl.uint(500));
  });

  it("No se puede retirar más de lo depositado", () => {
    simnet.callPublicFn(
      "vault",
      "deposit",
      [Cl.uint(500)],
      wallet1
    );

    const { result } = simnet.callPublicFn(
      "vault",
      "withdraw",
      [Cl.uint(1000)],
      wallet1
    );

    expect(result).toBeErr(Cl.uint(101));
  });

  it("TVL se actualiza correctamente", () => {
    simnet.callPublicFn(
      "vault",
      "deposit",
      [Cl.uint(1000)],
      wallet1
    );

    simnet.callPublicFn(
      "vault",
      "deposit",
      [Cl.uint(2000)],
      wallet2
    );

    const tvl = simnet.callReadOnlyFn(
      "vault",
      "get-total-tvl",
      [],
      wallet1
    );

    expect(tvl.result).toBeOk(Cl.uint(3000));
  });

  it("Solo el owner puede cambiar estrategia", () => {
    const ownerResult = simnet.callPublicFn(
      "vault",
      "set-strategy",
      [Cl.uint(STRATEGY_GROWTH)],
      deployer
    );

    expect(ownerResult.result).toBeOk(Cl.bool(true));

    const nonOwnerResult = simnet.callPublicFn(
      "vault",
      "set-strategy",
      [Cl.uint(STRATEGY_HOLD)],
      wallet1
    );

    expect(nonOwnerResult.result).toBeErr(Cl.uint(100));
  });

  it("APY cambia según la estrategia", () => {
    let apy = simnet.callReadOnlyFn(
      "vault",
      "get-estimated-apy",
      [],
      deployer
    );

    expect(apy.result).toBeOk(Cl.uint(400));

    simnet.callPublicFn(
      "vault",
      "set-strategy",
      [Cl.uint(STRATEGY_GROWTH)],
      deployer
    );

    apy = simnet.callReadOnlyFn(
      "vault",
      "get-estimated-apy",
      [],
      deployer
    );

    expect(apy.result).toBeOk(Cl.uint(1000));
  });

  it("Emergency withdraw funciona correctamente", () => {
    simnet.callPublicFn(
      "vault",
      "deposit",
      [Cl.uint(5000)],
      wallet1
    );

    const { result } = simnet.callPublicFn(
      "vault",
      "emergency-withdraw",
      [],
      wallet1
    );

    expect(result).toBeOk(Cl.bool(true));

    const balance = simnet.callReadOnlyFn(
      "vault",
      "get-user-balance",
      [Cl.principal(wallet1)],
      wallet1
    );

    expect(balance.result).toBeOk(Cl.uint(0));
  });

  it("get-vault-info retorna datos correctos", () => {
    simnet.callPublicFn(
      "vault",
      "deposit",
      [Cl.uint(1000)],
      wallet1
    );

    const vaultInfo = simnet.callReadOnlyFn(
      "vault",
      "get-vault-info",
      [],
      wallet1
    );

    expect(vaultInfo.result).toBeOk(
      Cl.tuple({
        "active-strategy": Cl.uint(STRATEGY_CONSERVATIVE),
        "total-tvl": Cl.uint(1000),
        "estimated-apy": Cl.uint(400)
      })
    );
  });

  it("No se puede depositar 0", () => {
    const { result } = simnet.callPublicFn(
      "vault",
      "deposit",
      [Cl.uint(0)],
      wallet1
    );

    expect(result).toBeErr(Cl.uint(102));
  });

  it("Múltiples usuarios pueden usar el vault simultáneamente", () => {
    simnet.callPublicFn(
      "vault",
      "deposit",
      [Cl.uint(1000)],
      wallet1
    );

    simnet.callPublicFn(
      "vault",
      "deposit",
      [Cl.uint(2000)],
      wallet2
    );

    const balance1 = simnet.callReadOnlyFn(
      "vault",
      "get-user-balance",
      [Cl.principal(wallet1)],
      wallet1
    );

    const balance2 = simnet.callReadOnlyFn(
      "vault",
      "get-user-balance",
      [Cl.principal(wallet2)],
      wallet2
    );

    expect(balance1.result).toBeOk(Cl.uint(1000));
    expect(balance2.result).toBeOk(Cl.uint(2000));

    const tvl = simnet.callReadOnlyFn(
      "vault",
      "get-total-tvl",
      [],
      wallet1
    );

    expect(tvl.result).toBeOk(Cl.uint(3000));
  });
});
