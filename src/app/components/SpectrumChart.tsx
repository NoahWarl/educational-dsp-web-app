import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { GlassCard } from './GlassCard';
import { SpectrumLine } from './dsp-utils';

interface SpectrumChartProps {
  spectrum: SpectrumLine[];
  title: string;
  maxFreq?: number;
  frequencyUnit?: 's' | 'ms';
}

export function SpectrumChart({ spectrum, title, maxFreq = 50, frequencyUnit = 's' }: SpectrumChartProps) {
  const displayScale = frequencyUnit === 'ms' ? 1 / 1000 : 1;
  const displayLabel = frequencyUnit === 'ms' ? 'kHz' : 'Hz';
  const filteredSpectrum = spectrum.filter(
    line => Math.abs(line.frequency) <= maxFreq && line.magnitude > 0.001
  );

  const chartData = filteredSpectrum
    .slice()
    .sort((a, b) => a.frequency - b.frequency)
    .map(line => ({
      frequency: line.frequency * displayScale,
      magnitude: line.magnitude,
      isReal: line.isReal,
      phase: line.phase,
      re: line.re ?? (line.magnitude * Math.cos(line.phase)),
      im: line.im ?? (line.magnitude * Math.sin(line.phase))
    }));

  const formatComplex = (re: number, im: number) => {
    const r = Math.abs(re) < 1e-10 ? 0 : re;
    const i = Math.abs(im) < 1e-10 ? 0 : im;
    const sign = i >= 0 ? '+' : '-';
    return `${r.toFixed(3)} ${sign} j${Math.abs(i).toFixed(3)}`;
  };

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="px-3 py-2 rounded-lg bg-black/80 backdrop-blur-xl border border-white/20">
          <p className="text-xs text-white/90">
            f: {data.frequency.toFixed(2)} {displayLabel}
          </p>
          <p className="text-xs text-[var(--glass-neon-blue)]">
            |X(f)|: {data.magnitude.toFixed(3)}
          </p>
          <p className="text-xs text-white/70 font-mono">
            X(f): {formatComplex(data.re, data.im)}
          </p>
          <p className="text-xs text-white/60">
            {data.isReal ? 'Real (cos)' : 'Complex (sin)'}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <GlassCard className="h-full">
      <h3 className="mb-4 text-white/90">{title}</h3>
      <ResponsiveContainer width="100%" height={250}>
        <BarChart data={chartData}>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="rgba(255,255,255,0.1)"
          />
          <XAxis
            dataKey="frequency"
            stroke="rgba(255,255,255,0.5)"
            tick={{ fill: 'rgba(255,255,255,0.7)', fontSize: 11 }}
            tickFormatter={(v) => (typeof v === 'number' ? v.toFixed(2) : v)}
            label={{ value: `Frequency (${displayLabel})`, position: 'insideBottom', offset: -5, fill: 'rgba(255,255,255,0.6)' }}
          />
          <YAxis
            stroke="rgba(255,255,255,0.5)"
            tick={{ fill: 'rgba(255,255,255,0.7)', fontSize: 12 }}
            label={{ value: 'Magnitude', angle: -90, position: 'insideLeft', fill: 'rgba(255,255,255,0.6)' }}
          />
          <Tooltip content={<CustomTooltip />} />
          <Bar dataKey="magnitude" radius={[8, 8, 0, 0]}>
            {chartData.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={entry.isReal ? 'var(--glass-purple)' : 'var(--glass-neon-cyan)'}
                filter={`drop-shadow(0 0 12px ${entry.isReal ? 'rgba(168,85,247,0.6)' : 'rgba(0,212,255,0.6)'})`}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <div className="mt-3 flex gap-4 text-xs text-white/60">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-[var(--glass-purple)]"
               style={{ filter: 'drop-shadow(0 0 6px rgba(168,85,247,0.6))' }} />
          <span>Real (cos)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-[var(--glass-neon-cyan)]"
               style={{ filter: 'drop-shadow(0 0 6px rgba(0,212,255,0.6))' }} />
          <span>Complex (sin)</span>
        </div>
      </div>
    </GlassCard>
  );
}
