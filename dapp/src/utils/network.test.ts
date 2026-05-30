import { describe, it, expect } from "vitest";
import {
  getActiveNetwork,
  getNetworkLabel,
  MAINNET_PASSPHRASE,
  TESTNET_PASSPHRASE,
} from "./network";

describe("getActiveNetwork", () => {
  it("returns 'testnet' for the SDF testnet passphrase", () => {
    expect(getActiveNetwork(TESTNET_PASSPHRASE, undefined)).toBe("testnet");
  });

  it("returns 'public' for the SDF mainnet passphrase", () => {
    expect(getActiveNetwork(MAINNET_PASSPHRASE, undefined)).toBe("public");
  });

  it("treats any passphrase containing 'Test' as testnet", () => {
    expect(getActiveNetwork("Test Custom Network", undefined)).toBe("testnet");
  });

  it("treats any passphrase containing 'Public' as mainnet", () => {
    expect(getActiveNetwork("Public Custom Network", undefined)).toBe("public");
  });

  it("falls back to the Horizon URL when the passphrase is missing", () => {
    expect(
      getActiveNetwork(undefined, "https://horizon-testnet.stellar.org"),
    ).toBe("testnet");
    expect(getActiveNetwork(undefined, "https://horizon.stellar.org")).toBe(
      "public",
    );
  });

  it("defaults to mainnet when nothing can be determined", () => {
    expect(getActiveNetwork(undefined, undefined)).toBe("public");
    expect(getActiveNetwork("", "")).toBe("public");
  });

  it("prefers the passphrase over the horizon URL when they disagree", () => {
    // A mis-configured deployment should trust the passphrase, which is
    // what the Stellar SDK itself uses to sign transactions.
    expect(
      getActiveNetwork(TESTNET_PASSPHRASE, "https://horizon.stellar.org"),
    ).toBe("testnet");
  });
});

describe("getNetworkLabel", () => {
  it("renders human-friendly labels", () => {
    expect(getNetworkLabel("testnet")).toBe("Testnet");
    expect(getNetworkLabel("public")).toBe("Mainnet");
  });
});
