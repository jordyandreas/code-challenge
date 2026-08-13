import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { Token } from "../lib/prices";
import { TokenIcon } from "./TokenIcon";

type TokenSelectProps = {
  label: string;
  tokens: Token[];
  value: string;
  onChange: (currency: string) => void;
  disabled?: boolean;
};

export function TokenSelect({
  label,
  tokens,
  value,
  onChange,
  disabled,
}: TokenSelectProps) {
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const selected = tokens.find((t) => t.currency === value);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return tokens;
    return tokens.filter((t) => t.currency.toLowerCase().includes(q));
  }, [tokens, query]);

  useEffect(() => {
    if (!open) return;

    function onPointerDown(e: PointerEvent) {
      if (!rootRef.current?.contains(e.target as Node)) {
        setOpen(false);
        setQuery("");
      }
    }

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        setQuery("");
      }
    }

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div className="token-select" ref={rootRef}>
      <span className="token-select__label">{label}</span>
      <button
        type="button"
        className="token-select__trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        disabled={disabled}
        onClick={() => setOpen((v) => !v)}
      >
        {selected ? (
          <>
            <TokenIcon symbol={selected.currency} />
            <span className="token-select__symbol">{selected.currency}</span>
          </>
        ) : (
          <span className="token-select__placeholder">Select token</span>
        )}
        <span className="token-select__chevron" aria-hidden>
          ▾
        </span>
      </button>

      {open && (
        <div className="token-select__panel" role="presentation">
          <input
            className="token-select__search"
            type="search"
            placeholder="Search token"
            value={query}
            autoFocus
            onChange={(e) => setQuery(e.target.value)}
          />
          <ul id={listId} className="token-select__list" role="listbox">
            {filtered.length === 0 && (
              <li className="token-select__empty">No tokens found</li>
            )}
            {filtered.map((token) => (
              <li key={token.currency} role="option" aria-selected={token.currency === value}>
                <button
                  type="button"
                  className={
                    token.currency === value
                      ? "token-select__option token-select__option--active"
                      : "token-select__option"
                  }
                  onClick={() => {
                    onChange(token.currency);
                    setOpen(false);
                    setQuery("");
                  }}
                >
                  <TokenIcon symbol={token.currency} />
                  <span>{token.currency}</span>
                  <span className="token-select__price">
                    ${token.price < 1 ? token.price.toPrecision(4) : token.price.toFixed(2)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
