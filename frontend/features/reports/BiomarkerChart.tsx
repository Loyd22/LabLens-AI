'use client';

import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { ReportBiomarker, ReportHistory } from '@/contracts/reports';
import { displayRange } from '@/lib/reference-display';
import { formatReportDate } from '@/lib/report-date';
import BiomarkerChange from '@/components/BiomarkerChange';

const axis = { fontSize: 11, fill: 'var(--muted)' };
const axisNumbers = new Intl.NumberFormat('en', { maximumSignificantDigits: 5, notation: 'compact' });

export default function BiomarkerChart({ biomarker, series }: { biomarker: ReportBiomarker; series: ReportHistory }) {
  const { name, unit } = biomarker;
  const latest = series.points.at(-1);
  const previous = series.points.at(-2);
  if (!latest || !previous) return null;

  const chartData = series.points.map(item => ({ time: Date.parse(item.reportDate), value: item.value }));
  const displayTime = (time: number) => formatReportDate(new Date(time).toISOString());
  const range = displayRange(biomarker.referenceMin, biomarker.referenceMax);
  const valueWithUnit = (value: number | string | readonly (number | string)[] | undefined) => [value, unit].filter(part => part != null).join(' ');

  return (
    <figure className="chart-panel">
      <figcaption className="chart-heading">
        <div><h3>{name}</h3><p className="muted">{unit ? `Measurement in ${unit}` : 'Measurement unit unavailable'}</p></div>
        <BiomarkerChange comparison={series} />
      </figcaption>
      <div className="chart-plot">
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <LineChart data={chartData} margin={{ top: 12, right: 16, left: 0, bottom: 8 }} accessibilityLayer>
            <CartesianGrid stroke="var(--line)" vertical={false} />
            <XAxis dataKey="time" type="number" scale="time" domain={['dataMin', 'dataMax']}
              ticks={chartData.map(point => point.time)} tickFormatter={displayTime} tick={axis}
              tickLine={false} axisLine={{ stroke: 'var(--line-strong)' }}
              minTickGap={18} interval="preserveStartEnd" padding={{ left: 10, right: 10 }} />
            <YAxis tick={axis} tickLine={false} axisLine={false} width={42} domain={['auto', 'auto']}
              tickFormatter={value => axisNumbers.format(value)} />
            <Tooltip formatter={value => [valueWithUnit(value), name]}
              labelFormatter={value => typeof value === 'number' ? displayTime(value) : ''}
              contentStyle={{ borderColor: 'var(--line)', borderRadius: 8 }} />
            {range && <ReferenceLine y={range.min} stroke="var(--line-strong)" strokeDasharray="4 5" ifOverflow="extendDomain" />}
            {range && range.max !== range.min && <ReferenceLine y={range.max} stroke="var(--line-strong)" strokeDasharray="4 5" ifOverflow="extendDomain" />}
            <Line type="linear" dataKey="value" stroke="var(--green)" strokeWidth={2.5}
              dot={{ r: 3, fill: 'var(--surface)', strokeWidth: 2 }} activeDot={{ r: 5 }} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
      {range && <p className="chart-legend"><span aria-hidden="true" /> Current reference range {range.min} to {range.max} {unit}</p>}
      <dl className="chart-metrics numeric">
        <div><dt>Latest</dt><dd>{valueWithUnit(latest.value)}</dd></div>
        <div><dt>Previous</dt><dd>{valueWithUnit(previous.value)}</dd></div>
      </dl>
      <details className="chart-values">
        <summary>View measurement history</summary>
        <table aria-label={`History for ${name}`}>
          <thead><tr><th scope="col">Date</th><th scope="col">Result</th></tr></thead>
          <tbody>{series.points.map((point, index) => (
            <tr key={index}><th scope="row">{formatReportDate(point.reportDate)}</th><td className="numeric">{valueWithUnit(point.value)}</td></tr>
          ))}</tbody>
        </table>
      </details>
    </figure>
  );
}
