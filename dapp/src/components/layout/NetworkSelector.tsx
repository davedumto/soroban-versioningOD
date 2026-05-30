import { useEffect, useRef, useState } from "react";
import {
  getActiveNetwork,
  getNetworkLabel,
  getOtherNetwork,
  getOtherNetworkUrl,
  type StellarNetwork,
} from "../../utils/network";

interface NetworkSelectorProps {
  /** Override for tests; defaults to the env-derived active network. */
  active?: StellarNetwork;
  /** Override for tests; defaults to `PUBLIC_OTHER_NETWORK_URL`. */
  otherUrl?: string | null;
}

/**
 * Compact dropdown that surfaces the active Stellar network and, if the
 * sibling deployment URL is configured, lets the user jump to the other
 * network's deployment.
 *
 * Tansu currently ships as two separate builds. Rather than embedding both
 * network configs into a single bundle (which would require a much larger
 * refactor of the wallet/Soroban wiring), the selector simply navigates
 * to the other deployment URL. This is the lightest-touch satisfaction of
 * issue #247 — a user-facing network selector that does not change the
 * existing twin-deployment topology.
 *
 * When `PUBLIC_OTHER_NETWORK_URL` is not configured the selector
 * gracefully degrades to a read-only badge matching the existing UI, so
 * a single-network deployment is unaffected.
 */
export default function NetworkSelector({
  active = getActiveNetwork(),
  otherUrl = getOtherNetworkUrl(),
}: NetworkSelectorProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  const other = getOtherNetwork(active);
  const activeLabel = getNetworkLabel(active);
  const otherLabel = getNetworkLabel(other);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (!rootRef.current) return;
      if (!rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const colorClasses =
    active === "testnet"
      ? "border-yellow text-yellow"
      : "border-zinc-500 text-secondary";
  const triggerBase =
    "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] md:text-xs font-semibold uppercase tracking-wide leading-none";

  if (!otherUrl) {
    // No sibling deployment configured — render the same read-only badge
    // as before so existing single-network builds are unchanged.
    return (
      <span
        className={`${triggerBase} ${colorClasses}`}
        aria-label={`Connected to Stellar ${activeLabel}`}
        title={`Connected to Stellar ${activeLabel}`}
      >
        {activeLabel}
      </span>
    );
  }

  return (
    <div ref={rootRef} className="relative inline-block">
      <button
        type="button"
        className={`${triggerBase} ${colorClasses} cursor-pointer hover:opacity-80`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Stellar network selector. Currently on ${activeLabel}.`}
        onClick={() => setOpen((v) => !v)}
      >
        <span>{activeLabel}</span>
        <svg
          aria-hidden="true"
          width="8"
          height="8"
          viewBox="0 0 8 8"
          fill="none"
        >
          <path
            d="M1 2.5 L4 5.5 L7 2.5"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label="Stellar network"
          className="absolute right-0 z-50 mt-2 min-w-[140px] rounded-md border border-zinc-700 bg-zinc-900 py-1 shadow-lg"
        >
          <li>
            <span
              role="option"
              aria-selected="true"
              className="flex items-center justify-between gap-2 px-3 py-1.5 text-xs font-medium text-primary"
            >
              <span>{activeLabel}</span>
              <span aria-hidden="true">✓</span>
            </span>
          </li>
          <li>
            <a
              role="option"
              aria-selected="false"
              href={otherUrl}
              rel="noopener"
              className="block px-3 py-1.5 text-xs text-secondary hover:bg-zinc-800 hover:text-primary"
            >
              {otherLabel}
            </a>
          </li>
        </ul>
      )}
    </div>
  );
}
