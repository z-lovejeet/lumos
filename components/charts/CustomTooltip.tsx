'use client';

export function CustomTooltip({ active, payload, label }: any) {
  if (active && payload && payload.length) {
    const displayLabel = label || (payload[0] && payload[0].payload && payload[0].payload.name) || payload[0].name;

    return (
      <div className="bg-card/95 backdrop-blur-md border border-border/80 p-3 rounded-2xl shadow-lg flex flex-col gap-1.5 min-w-[148px] text-xs">
        {displayLabel && (
          <p className="font-semibold text-foreground text-xs border-b border-border/60 pb-1">
            {displayLabel}
          </p>
        )}
        <div className="flex flex-col gap-1 mt-0.5">
          {payload.map((entry: any, index: number) => {
            const color = entry.color || entry.payload?.fill || 'var(--primary)';
            const name = entry.name;
            let value = entry.value;

            if (typeof value === 'number' && !Number.isInteger(value)) {
              value = value.toFixed(2);
            }

            return (
              <div key={index} className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-1.5">
                  <div
                    className="w-2 h-2 rounded-full ring-2 ring-card shrink-0"
                    style={{ backgroundColor: color }}
                  />
                  <span className="text-muted-foreground capitalize truncate max-w-[105px]">
                    {name}:
                  </span>
                </div>
                <span className="font-mono font-semibold tabular-nums text-foreground">
                  {value}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }
  return null;
}
