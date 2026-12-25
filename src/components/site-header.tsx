// These become links once the pages behind them exist.
const NAV_ITEMS = ["Flights", "Trip Planner", "Flight Tracker"];

export function SiteHeader() {
  return (
    <header className="flex h-17 items-center gap-6 bg-white px-5 lg:px-12">
      <div className="text-2xl font-extrabold tracking-tight text-brand">
        Basewallet
      </div>
      <div className="hidden flex-1 justify-center gap-2 text-[15px] text-muted md:flex">
        {NAV_ITEMS.map((item, index) => (
          <span
            key={item}
            className={
              index === 0
                ? "rounded-full bg-brand-soft px-3.5 py-2 font-semibold text-brand-text"
                : "px-3.5 py-2"
            }
          >
            {item}
          </span>
        ))}
      </div>
      <div className="ml-auto flex items-center gap-3 text-sm md:ml-0">
        <span className="rounded-full bg-well px-3 py-2">EN</span>
        <span className="rounded-full bg-well px-3 py-2">NGN</span>
        <span
          aria-hidden="true"
          className="flex size-9 items-center justify-center rounded-full bg-brand-soft text-[13px] font-bold text-brand-text"
        >
          CH
        </span>
      </div>
    </header>
  );
}
