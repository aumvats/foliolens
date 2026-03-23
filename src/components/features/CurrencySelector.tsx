"use client";

const CURRENCIES = ["USD", "EUR", "GBP", "JPY", "CAD"];

type CurrencySelectorProps = {
  value: string;
  onChange: (currency: string) => void;
};

export function CurrencySelector({ value, onChange }: CurrencySelectorProps) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="h-8 px-2 rounded-md bg-input-bg border border-input-border text-xs text-text-primary cursor-pointer focus:outline-none focus:ring-[3px] focus:ring-accent/15 focus:border-accent transition-all duration-normal hover:border-accent/40"
    >
      {CURRENCIES.map((c) => (
        <option key={c} value={c}>
          {c}
        </option>
      ))}
    </select>
  );
}
