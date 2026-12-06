'use client';

export function CustomTooltip({ active, payload, label }: any) {
  if (active && payload && payload.length) {
    const displayLabel = label || (payload[0] && payload[0].payload && payload[0].payload.name) || payload[0].name;

    return (
      <div className="bg-background/90 backdrop-blur-xl border border-border/70 p-3 rounded-xl shadow-xl flex flex-col gap-1.5 min-w-[140px] text-xs">
        {displayLabel && (
          <p className="font-bold text-foreground text-xs border-b border-border/50 pb-1">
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
                    className="w-2 h-2 rounded-full ring-2 ring-background shrink-0" 
                    style={{ backgroundColor: color }}
                  />
                  <span className="text-muted-foreground capitalize truncate max-w-[100px]">
                    {name}:
                  </span>
                </div>
                <span className="font-semibold text-foreground">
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
