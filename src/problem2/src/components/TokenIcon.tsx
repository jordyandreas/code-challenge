import { useEffect, useState } from "react";
import { tokenIconUrl, tokenInitials } from "../lib/icons";

type TokenIconProps = {
  symbol: string;
  size?: number;
};

export function TokenIcon({ symbol, size = 28 }: TokenIconProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [symbol]);

  if (failed) {
    return (
      <span
        className="token-icon token-icon--fallback"
        style={{ width: size, height: size, fontSize: size * 0.32 }}
        aria-hidden
      >
        {tokenInitials(symbol)}
      </span>
    );
  }

  return (
    <img
      className="token-icon"
      src={tokenIconUrl(symbol)}
      alt=""
      width={size}
      height={size}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}
