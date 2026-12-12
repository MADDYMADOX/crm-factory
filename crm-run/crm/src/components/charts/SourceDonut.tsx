import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { cn } from '../../lib/cn'
import { percent } from '../../lib/format'
import type { contactsBySource } from '../../store/selectors'
import type { ContactSource } from '../../types'
import { muted } from '../ui/styles'
import { ChartTooltip, TooltipCard } from './ChartTooltip'

type Slice = ReturnType<typeof contactsBySource>[number]

/** Each source keeps its colour whatever the numbers are. This order passed colour-blind checks in both themes. */
const COLORS: Record<ContactSource, string> = {
  Website: 'var(--chart-indigo)',
  Referral: 'var(--chart-rose)',
  'Cold Call': 'var(--chart-sky)',
  Event: 'var(--chart-amber)',
  LinkedIn: 'var(--chart-emerald)',
}

export function SourceDonut({ data }: { data: Slice[] }) {
  const total = data.reduce((sum, d) => sum + d.count, 0)
  const share = (count: number) => percent((count / total) * 100)
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative size-44" aria-hidden>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart accessibilityLayer={false}>
            <Pie
              data={data}
              dataKey="count"
              nameKey="source"
              innerRadius="68%"
              outerRadius="100%"
              startAngle={90}
              endAngle={-270}
              stroke="var(--chart-surface)"
              strokeWidth={2}
              isAnimationActive={false}
            >
              {data.map((d) => (
                <Cell key={d.source} fill={COLORS[d.source]} />
              ))}
            </Pie>
            <Tooltip
              wrapperStyle={{ zIndex: 1 }}
              content={
                <ChartTooltip<Slice>
                  render={(d) => (
                    <TooltipCard
                      title={d.source}
                      lines={[
                        { label: 'Contacts', value: String(d.count), color: COLORS[d.source] },
                        { label: 'Share', value: share(d.count) },
                      ]}
                    />
                  )}
                />
              }
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-semibold tracking-tight">{total}</span>
          <span className={cn('text-xs', muted)}>contacts</span>
        </div>
      </div>
      <ul className="w-full space-y-1.5 text-xs">
        {data.map((d) => (
          <li key={d.source} className="flex items-center gap-2">
            <span className="size-2.5 shrink-0 rounded-full" style={{ background: COLORS[d.source] }} aria-hidden />
            <span className="flex-1">{d.source}</span>
            <span className="font-medium tabular-nums">{d.count}</span>
            <span className={cn('w-9 text-right tabular-nums', muted)}>{share(d.count)}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
