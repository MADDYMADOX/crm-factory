import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useMoney } from '../../hooks/useMoney'
import { plural } from '../../lib/format'
import type { revenueByMonth } from '../../store/selectors'
import { axisTick, ChartTooltip, TooltipCard } from './ChartTooltip'

type Month = ReturnType<typeof revenueByMonth>[number]

export function RevenueArea({ data }: { data: Month[] }) {
  const { money, compact } = useMoney()
  return (
    <div role="img" aria-label={`Revenue won: ${data.map((d) => `${d.fullLabel} ${money(d.value)}`).join(', ')}`} className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: 0 }} accessibilityLayer={false}>
          <CartesianGrid vertical={false} stroke="var(--chart-grid)" />
          <XAxis dataKey="label" tick={axisTick} tickLine={false} axisLine={{ stroke: 'var(--chart-grid)' }} tickMargin={8} padding={{ left: 12, right: 12 }} />
          <YAxis tick={axisTick} tickLine={false} axisLine={false} tickFormatter={compact} width={52} />
          <Tooltip
            cursor={{ stroke: 'var(--chart-text)', strokeWidth: 1 }}
            content={
              <ChartTooltip<Month>
                render={(d) => (
                  <TooltipCard
                    title={d.fullLabel}
                    lines={[
                      { label: 'Revenue won', value: money(d.value), color: 'var(--chart-indigo)' },
                      { label: 'Closed', value: plural(d.count, 'deal') },
                    ]}
                  />
                )}
              />
            }
          />
          <Area
            type="monotone"
            dataKey="value"
            stroke="var(--chart-indigo)"
            strokeWidth={2}
            strokeLinecap="round"
            fill="var(--chart-indigo)"
            fillOpacity={0.1}
            dot={{ r: 4, fill: 'var(--chart-indigo)', fillOpacity: 1, stroke: 'var(--chart-surface)', strokeWidth: 2 }}
            activeDot={{ r: 5, fill: 'var(--chart-indigo)', stroke: 'var(--chart-surface)', strokeWidth: 2 }}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
