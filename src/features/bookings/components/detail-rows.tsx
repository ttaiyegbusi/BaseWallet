/** Names on the left and what they are on the right. */
export function DetailRows({ rows }: { rows: [string, string][] }) {
  return (
    <dl className="px-3 py-[7px]">
      {rows.map(([name, value]) => (
        <div
          key={name}
          className="flex min-h-[30px] items-center justify-between gap-3"
        >
          <dt className="text-body">{name}</dt>
          <dd className="min-w-0 text-right font-medium wrap-break-word">
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
