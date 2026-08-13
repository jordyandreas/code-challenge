# Problem 3

Issues I found in the original `WalletPage` snippet, plus a cleaned-up version in `WalletPage.tsx`.

I assumed we only want balances with `amount > 0` on known chains (priority > -99). Prices are a `Record<string, number>`. I didn't bring in whatever `Box` / CSS-modules setup the snippet implied — the refactor just uses a `div`.

## Bugs

1. **`lhsPriority` doesn't exist.** The filter stores `balancePriority` then checks `lhsPriority`. That's a straight reference error / dead filter. Use the variable you actually defined.

2. **Filter condition looks backwards.** It returns true when `amount <= 0`. For a wallet list you'd normally keep positive balances on supported chains, e.g. `priority > -99 && amount > 0`.

3. **`blockchain` isn't on `WalletBalance`.** The code uses `balance.blockchain` but the interface only has `currency` and `amount`. Add the field (TS should have flagged this).

4. **`formattedBalances` is unused.** You format into one array, then render from `sortedBalances` while typing those rows as `FormattedWalletBalance`. So `formatted` is never actually there when you render. Either map the formatted list or format in the row map.

5. **Sort comparator can fall through with no return.** Equal priorities should `return 0`.

6. **Missing prices → NaN.** `prices[currency] * amount` blows up to NaN if the price is missing. Use `?? 0` or skip those rows.

## Perf / hooks

7. **`useMemo(..., [balances, prices])` but `prices` isn't used inside.** Every price update re-runs filter/sort for no reason. Deps should be `[balances]`.

8. **Extra work:** format an array you never use, map again for rows, call `getPriority` in both filter and sort. Cheaper to attach priority once, then filter/sort/format.

9. **`getPriority` lives inside the component.** It's pure — park it (or a map) at module scope. Also drop the `any`.

## React / TS smell

10. `interface Props extends BoxProps {}` does nothing. Just use `BoxProps` or props that match what you render.

11. You pull `children` out of props and never render them. Either show them or don't destructure them away.

12. `getPriority(blockchain: any)` — type the chain (union / string) properly.

13. `key={index}` on a sorted list is shaky. Prefer something stable like `` `${blockchain}-${currency}` ``.

14. `React.FC` isn't buying anything here. Plain `function WalletPage(props: Props)` is clearer.

15. `classes.row` is never defined/imported.

16. Props look like `BoxProps` but you spread onto a `<div>`. Use `Box`, or type for a div (`HTMLAttributes<HTMLDivElement>`).

## Refactor

`WalletPage.tsx` fixes the above: typed balances + priority helper outside the component, one memoized pipeline, correct filter/sort, safe USD calc, stable keys.
