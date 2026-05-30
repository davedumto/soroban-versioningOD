import { describe, it, expect } from "vitest";
import {
  getActiveNetwork,
  getNetworkLabel,
  getOtherNetwork,
  getOtherNetworkUrl,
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

describe("getOtherNetwork", () => {
  it("returns mainnet when active is testnet", () => {
    expect(getOtherNetwork("testnet")).toBe("public");
  });

  it("returns testnet when active is mainnet", () => {
    expect(getOtherNetwork("public")).toBe("testnet");
  });
});

describe("getOtherNetworkUrl", () => {
  it("returns a configured HTTPS URL", () => {
    expect(getOtherNetworkUrl("https://testnet.tansu.dev")).toBe(
      "https://testnet.tansu.dev",
    );
  });

  it("accepts plain HTTP for local development", () => {
    expect(getOtherNetworkUrl("http://localhost:4321")).toBe(
      "http://localhost:4321",
    );
  });

  it("trims surrounding whitespace", () => {
    expect(getOtherNetworkUrl("  https://tansu.dev  ")).toBe(
      "https://tansu.dev",
    );
  });

  it("returns null when unset", () => {
    expect(getOtherNetworkUrl(undefined)).toBeNull();
    expect(getOtherNetworkUrl("")).toBeNull();
    expect(getOtherNetworkUrl("   ")).toBeNull();
  });

  it("rejects non-http(s) schemes to avoid javascript: links", () => {
    expect(getOtherNetworkUrl("javascript:alert(1)")).toBeNull();
    expect(getOtherNetworkUrl("file:///etc/passwd")).toBeNull();
  });
});
