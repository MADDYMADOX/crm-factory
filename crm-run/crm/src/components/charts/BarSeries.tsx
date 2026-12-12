import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { axisTick, ChartTooltip, TooltipCard, type TooltipLine } from './ChartTooltip'

export interface BarDatum {
  label: string
  value: number
  /** Full name for the tooltip and for screen readers. */
  title: string
  lines: TooltipLine[]
}

interface BarSeriesProps {
  label: string
  data: BarDatum[]
  format: (value: number) => string
  /** "rows" suits named categories because labels never collide; "columns" suits time. */
  layout: 'rows' | 'columns'
  /** Fixes the end of the scale, for example 100 for percentages. */
  max?: number
}

/** One-colour bars with the value printed at each tip. */
export function BarSeries({ label, data, format, layout, max }: BarSeriesProps) {
  const rows = layout === 'rows'
  const labelled = rows || data.length <= 8
  const domain: [number, number | 'auto'] = [0, max ?? 'auto']
  const categoryAxis = {
    dataKey: 'label',
    tick: axisTick,
    tickLine: false,
    axisLine: { stroke: 'var(--chart-grid)' },
    tickMargin: 8,
  }
  return (
    <div
      role="img"
      aria-label={`${label}: ${data.map((d) => `${d.title} ${format(d.value)}`).join(', ')}`}
      className="h-64"
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout={rows ? 'vertical' : 'horizontal'}
          margin={rows ? { top: 0, right: 56, bottom: 0, left: 0 } : { top: 24, right: 8, bottom: 0, left: 0 }}
          accessibilityLayer={false}
        >
          {!labelled && <CartesianGrid vertical={false} stroke="var(--chart-grid)" />}
          {rows ? (
            <>
              <XAxis type="number" hide domain={domain} />
              <YAxis type="category" width={84} {...categoryAxis} />
            </>
          ) : (
            <>
              <XAxis {...categoryAxis} interval={labelled ? 0 : 'preserveStartEnd'} />
              <YAxis hide={labelled} tick={axisTick} tickLine={false} axisLine={false} tickFormatter={format} width={52} domain={domain} />
            </>
          )}
          <Tooltip
            cursor={{ fill: 'var(--chart-hover)' }}
            content={<ChartTooltip<BarDatum> render={(d) => <TooltipCard title={d.title} lines={d.lines} />} />}
          />
          <Bar
            dataKey="value"
            fill="var(--chart-indigo)"
            maxBarSize={24}
            radius={rows ? [0, 4, 4, 0] : [4, 4, 0, 0]}
            isAnimationActive={false}
          >
            {labelled && (
              <LabelList
                dataKey="value"
                position={rows ? 'right' : 'top'}
                offset={8}
                fill="var(--chart-strong)"
                fontSize={12}
                fontWeight={500}
                formatter={(value) => format(Number(value))}
              />
            )}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
