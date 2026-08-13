import { useEffect, useState } from "react";
import { SwapForm } from "./components/SwapForm";
import { fetchTokens, type Token } from "./lib/prices";

type LoadState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; tokens: Token[] };

export default function App() {
  const [state, setState] = useState<LoadState>({ status: "loading" });

  useEffect(() => {
    let cancelled = false;

    fetchTokens()
      .then((tokens) => {
        if (cancelled) return;
        if (tokens.length < 2) {
          setState({ status: "error", message: "Not enough priced tokens to swap." });
          return;
        }
        setState({ status: "ready", tokens });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setState({
          status: "error",
          message: err instanceof Error ? err.message : "Failed to load prices.",
        });
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="app-shell">
      <div className="app-glow" aria-hidden />
      <main className="app-main">
        {state.status === "loading" && (
          <div className="app-status" role="status">
            <span className="swap-spinner" aria-hidden />
            Loading market prices…
          </div>
        )}
        {state.status === "error" && (
          <div className="app-status app-status--error" role="alert">
            {state.message}
          </div>
        )}
        {state.status === "ready" && <SwapForm tokens={state.tokens} />}
      </main>
    </div>
  );
}
