import { useMemo, type HTMLAttributes } from "react";

/**
 * Refactored WalletPage for the code-challenge review.
 * Hooks / WalletRow are lightly stubbed so the rewrite is self-contained.
 */

export type Blockchain = "Osmosis" | "Ethereum" | "Arbitrum" | "Zilliqa" | "Neo";

export interface WalletBalance {
  currency: string;
  amount: number;
  blockchain: Blockchain | string;
}

interface FormattedWalletBalance extends WalletBalance {
  formatted: string;
  priority: number;
}

type Props = HTMLAttributes<HTMLDivElement>;

const PRIORITY: Record<string, number> = {
  Osmosis: 100,
  Ethereum: 50,
  Arbitrum: 30,
  Zilliqa: 20,
  Neo: 20,
};

function getPriority(blockchain: string): number {
  return PRIORITY[blockchain] ?? -99;
}

// --- stubs (replace with real hooks / components in a full app) ---

function useWalletBalances(): WalletBalance[] {
  return [];
}

function usePrices(): Record<string, number> {
  return {};
}

type WalletRowProps = {
  className?: string;
  amount: number;
  usdValue: number;
  formattedAmount: string;
};

function WalletRow(props: WalletRowProps) {
  const { className, amount, usdValue, formattedAmount } = props;
  return (
    <div className={className}>
      <span>{formattedAmount}</span>
      <span>{amount}</span>
      <span>{usdValue}</span>
    </div>
  );
}

// --- page ---

export function WalletPage(props: Props) {
  const { className, ...rest } = props;
  const balances = useWalletBalances();
  const prices = usePrices();

  const formattedBalances = useMemo(() => {
    return balances
      .map((balance) => ({
        ...balance,
        priority: getPriority(balance.blockchain),
      }))
      .filter((balance) => balance.priority > -99 && balance.amount > 0)
      .sort((lhs, rhs) => {
        if (lhs.priority > rhs.priority) return -1;
        if (rhs.priority > lhs.priority) return 1;
        return 0;
      })
      .map(
        (balance): FormattedWalletBalance => ({
          ...balance,
          formatted: balance.amount.toFixed(2),
        }),
      );
  }, [balances]);

  const rows = formattedBalances.map((balance) => {
    const price = prices[balance.currency] ?? 0;
    const usdValue = price * balance.amount;

    return (
      <WalletRow
        className={className}
        key={`${balance.blockchain}-${balance.currency}`}
        amount={balance.amount}
        usdValue={usdValue}
        formattedAmount={balance.formatted}
      />
    );
  });

  return <div {...rest}>{rows}</div>;
}

export default WalletPage;
