import { useMemo, useState, type FormEvent } from "react";
import {
  convertAmount,
  formatAmount,
  formatRate,
  type Token,
} from "../lib/prices";
import { TokenSelect } from "./TokenSelect";

type SwapFormProps = {
  tokens: Token[];
};

type Status = "idle" | "loading" | "success" | "error";

function parseAmount(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (!/^\d*\.?\d+$/.test(trimmed)) return null;
  const n = Number(trimmed);
  if (!Number.isFinite(n)) return null;
  return n;
}

export function SwapForm({ tokens }: SwapFormProps) {
  const [fromCurrency, setFromCurrency] = useState(
    () => tokens.find((t) => t.currency === "ETH")?.currency ?? tokens[0]?.currency ?? "",
  );
  const [toCurrency, setToCurrency] = useState(
    () => tokens.find((t) => t.currency === "USDC")?.currency ?? tokens[1]?.currency ?? "",
  );
  const [amount, setAmount] = useState("1");
  const [touched, setTouched] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [statusMessage, setStatusMessage] = useState("");
  const [flipping, setFlipping] = useState(false);

  const fromToken = tokens.find((t) => t.currency === fromCurrency);
  const toToken = tokens.find((t) => t.currency === toCurrency);

  const parsed = parseAmount(amount);
  const receive =
    parsed !== null && fromToken && toToken
      ? convertAmount(parsed, fromToken.price, toToken.price)
      : 0;

  const error = useMemo(() => {
    if (!fromToken || !toToken) return "Select both tokens.";
    if (fromCurrency === toCurrency) return "Choose two different tokens.";
    if (amount.trim() === "") return "Enter an amount to send.";
    if (parsed === null) return "Amount must be a valid number.";
    if (parsed <= 0) return "Amount must be greater than zero.";
    return null;
  }, [amount, fromCurrency, toCurrency, fromToken, toToken, parsed]);

  function handleFlip() {
    setFlipping(true);
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
    if (parsed !== null && fromToken && toToken) {
      setAmount(String(convertAmount(parsed, fromToken.price, toToken.price)));
    }
    window.setTimeout(() => setFlipping(false), 280);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setTouched(true);
    if (error) {
      setStatus("error");
      setStatusMessage(error);
      return;
    }

    setStatus("loading");
    setStatusMessage("Submitting swap…");

    await new Promise((r) => setTimeout(r, 1400));

    setStatus("success");
    setStatusMessage(
      `Swapped ${formatAmount(parsed!)} ${fromCurrency} → ${formatAmount(receive)} ${toCurrency}`,
    );
  }

  return (
    <form className="swap-card" onSubmit={handleSubmit} noValidate>
      <header className="swap-card__header">
        <p className="swap-card__brand">Switcheo</p>
        <h1 className="swap-card__title">Swap</h1>
        <p className="swap-card__subtitle">Exchange tokens at live market rates</p>
      </header>

      <div className="swap-field">
        <div className="swap-field__top">
          <TokenSelect
            label="You pay"
            tokens={tokens}
            value={fromCurrency}
            onChange={(c) => {
              setFromCurrency(c);
              setStatus("idle");
            }}
            disabled={status === "loading"}
          />
        </div>
        <label className="swap-field__amount" htmlFor="input-amount">
          <span className="visually-hidden">Amount to send</span>
          <input
            id="input-amount"
            inputMode="decimal"
            autoComplete="off"
            placeholder="0.0"
            value={amount}
            disabled={status === "loading"}
            onChange={(e) => {
              setAmount(e.target.value);
              setStatus("idle");
            }}
            onBlur={() => setTouched(true)}
          />
        </label>
        {fromToken && (
          <p className="swap-field__hint">
            ≈ ${formatAmount(parsed !== null ? parsed * fromToken.price : 0, 2)} USD
          </p>
        )}
      </div>

      <div className="swap-flip-wrap">
        <button
          type="button"
          className={flipping ? "swap-flip swap-flip--spin" : "swap-flip"}
          aria-label="Flip tokens"
          disabled={status === "loading"}
          onClick={handleFlip}
        >
          ↕
        </button>
      </div>

      <div className="swap-field">
        <div className="swap-field__top">
          <TokenSelect
            label="You receive"
            tokens={tokens}
            value={toCurrency}
            onChange={(c) => {
              setToCurrency(c);
              setStatus("idle");
            }}
            disabled={status === "loading"}
          />
        </div>
        <label className="swap-field__amount" htmlFor="output-amount">
          <span className="visually-hidden">Amount to receive</span>
          <input
            id="output-amount"
            readOnly
            tabIndex={-1}
            value={error && touched ? "" : formatAmount(receive)}
            placeholder="0.0"
          />
        </label>
      </div>

      {fromToken && toToken && fromCurrency !== toCurrency && (
        <p className="swap-rate">{formatRate(fromToken, toToken)}</p>
      )}

      {touched && error && (
        <p className="swap-error" role="alert">
          {error}
        </p>
      )}

      {status === "success" && (
        <p className="swap-success" role="status">
          {statusMessage}
        </p>
      )}

      <button
        type="submit"
        className="swap-submit"
        disabled={status === "loading" || (!!touched && !!error)}
      >
        {status === "loading" ? (
          <>
            <span className="swap-spinner" aria-hidden />
            Confirming…
          </>
        ) : (
          "Confirm swap"
        )}
      </button>
    </form>
  );
}
