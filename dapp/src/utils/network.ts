/**
 * Network detection helpers.
 *
 * Tansu currently ships as two separate deployments (testnet and mainnet),
 * each built from the same source with a different set of `PUBLIC_*` env
 * vars. The build is therefore pinned to a single network at compile time.
 *
 * This module centralises the small bits of UI logic that need to know
 * which network the running build is talking to, so all callers agree on
 * the same answer and so a future runtime network selector (see issue
 * #247) has a single place to swap in.
 */

/**
 * A network identifier used by Stellar tooling (Stellar Expert paths,
 * Soroban Domains, etc.). "public" is mainnet in Stellar parlance.
 */
export type StellarNetwork = "testnet" | "public";

/**
 * Mainnet (a.k.a. "public") network passphrase as published by SDF.
 */
export const MAINNET_PASSPHRASE =
  "Public Global Stellar Network ; September 2015";

/**
 * Testnet network passphrase as published by SDF.
 */
export const TESTNET_PASSPHRASE = "Test SDF Network ; September 2015";

/**
 * Resolve the active Stellar network for the running build.
 *
 * Detection order:
 *   1. The Soroban network passphrase (authoritative — this is what
 *      Stellar/Soroban tooling itself uses to distinguish networks).
 *   2. A fallback heuristic on the Horizon URL, kept for backwards
 *      compatibility with the existing call sites.
 *   3. Default to "public" (mainnet) — this matches the most common
 *      production case and keeps Stellar Expert links pointing at the
 *      safer surface if the build is mis-configured.
 */
export function getActiveNetwork(
  passphrase: string | undefined = import.meta.env
    .PUBLIC_SOROBAN_NETWORK_PASSPHRASE,
  horizonUrl: string | undefined = import.meta.env.PUBLIC_HORIZON_URL,
): StellarNetwork {
  if (passphrase) {
    if (passphrase === TESTNET_PASSPHRASE) return "testnet";
    if (passphrase === MAINNET_PASSPHRASE) return "public";
    // Be lenient: some local/dev setups append whitespace or extra suffixes.
    if (passphrase.includes("Test")) return "testnet";
    if (passphrase.includes("Public")) return "public";
  }

  if (horizonUrl && horizonUrl.includes("testnet")) return "testnet";

  return "public";
}

/**
 * Human-friendly label for the active network, suitable for UI badges.
 */
export function getNetworkLabel(network: StellarNetwork): string {
  return network === "testnet" ? "Testnet" : "Mainnet";
}

/**
 * The other Stellar network — the one the current build is *not* talking to.
 *
 * The selector UI always offers a single alternative to the active deployment.
 */
export function getOtherNetwork(active: StellarNetwork): StellarNetwork {
  return active === "testnet" ? "public" : "testnet";
}

/**
 * URL of the sibling deployment for the *other* Stellar network, if the
 * dApp owner has configured one at build time.
 *
 * Tansu currently ships as two separate builds. The selector renders the
 * other network as a link to its deployment URL, configured via
 * `PUBLIC_OTHER_NETWORK_URL`. Returns `null` when unset or invalid, in
 * which case the selector falls back to a read-only badge.
 */
export function getOtherNetworkUrl(
  envUrl: string | undefined = import.meta.env.PUBLIC_OTHER_NETWORK_URL,
): string | null {
  if (!envUrl) return null;
  const trimmed = envUrl.trim();
  if (!trimmed) return null;
  if (!/^https?:\/\//i.test(trimmed)) return null;
  return trimmed;
}
