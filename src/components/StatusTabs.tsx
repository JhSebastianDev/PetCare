interface StatusTabsProps<T extends string> {
  tabs: readonly T[];
  value: T;
  counts: Record<T, number>;
  onChange: (tab: T) => void;
}

/** Pestañas con contador para agrupar citas por estado. */
export function StatusTabs<T extends string>({ tabs, value, counts, onChange }: StatusTabsProps<T>) {
  return (
    <div className="tabs" role="tablist">
      {tabs.map((tab) => (
        <button
          key={tab}
          type="button"
          role="tab"
          aria-selected={value === tab}
          className={`tab ${value === tab ? 'active' : ''}`}
          onClick={() => onChange(tab)}
        >
          {tab}
          {counts[tab] > 0 && <span className="count">{counts[tab]}</span>}
        </button>
      ))}
    </div>
  );
}
