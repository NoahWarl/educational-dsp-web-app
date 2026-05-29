import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceDot } from 'recharts';
import { GlassCard } from './GlassCard';

interface WaveformChartProps {
  data: { time: number; value: number }[];
  samples?: { time: number; value: number }[];
  title: string;
  showSamples?: boolean;
  reconstructed?: { time: number; value: number }[];
  timeUnit?: 's' | 'ms';
}

export function WaveformChart({
  data,
  samples,
  title,
  showSamples = false,
  reconstructed,
  timeUnit = 's'
}: WaveformChartProps) {
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="px-3 py-2 rounded-lg bg-black/80 backdrop-blur-xl border border-white/20">
          <p className="text-xs text-white/90">
            t: {payload[0].payload.time.toFixed(3)}{timeUnit}
          </p>
          <p className="text-xs text-[var(--glass-electric-green)]">
            x(t): {payload[0].value.toFixed(3)}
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
        <LineChart data={data}>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="rgba(255,255,255,0.1)"
            strokeWidth={1}
          />
          <XAxis
            dataKey="time"
            stroke="rgba(255,255,255,0.5)"
            tick={{ fill: 'rgba(255,255,255,0.7)', fontSize: 12 }}
            label={{ value: `Time (${timeUnit})`, position: 'insideBottom', offset: -5, fill: 'rgba(255,255,255,0.6)' }}
          />
          <YAxis
            stroke="rgba(255,255,255,0.5)"
            tick={{ fill: 'rgba(255,255,255,0.7)', fontSize: 12 }}
            label={{ value: 'Amplitude', angle: -90, position: 'insideLeft', fill: 'rgba(255,255,255,0.6)' }}
          />
          <Tooltip content={<CustomTooltip />} />
          <Line
            type="monotone"
            dataKey="value"
            stroke="var(--glass-electric-green)"
            strokeWidth={2}
            dot={false}
            filter="drop-shadow(0 0 8px rgba(0,255,136,0.6))"
          />
          {reconstructed && (
            <Line
              type="monotone"
              data={reconstructed}
              dataKey="value"
              stroke="var(--glass-neon-cyan)"
              strokeWidth={2}
              dot={false}
              filter="drop-shadow(0 0 8px rgba(0,212,255,0.6))"
            />
          )}
          {showSamples && samples && samples.map((sample, idx) => (
            <ReferenceDot
              key={idx}
              x={sample.time}
              y={sample.value}
              r={4}
              fill="var(--glass-neon-blue)"
              stroke="white"
              strokeWidth={2}
              filter="drop-shadow(0 0 6px rgba(0,212,255,0.8))"
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </GlassCard>
  );
}
