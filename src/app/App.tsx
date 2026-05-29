import { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { SignalInput } from './components/SignalInput';
import { SystemConfig } from './components/SystemConfig';
import { NyquistChecker } from './components/NyquistChecker';
import { WaveformChart } from './components/WaveformChart';
import { SpectrumChart } from './components/SpectrumChart';
import { GlassCard } from './components/GlassCard';
import {
  SignalComponent,
  evaluateSignal,
  sampleSignal,
  computeSpectrum,
  computeSampledSpectrum,
  checkNyquist,
  reconstructSignal,
  applyFilterToSpectrum,
  FilterSettings,
  TimeUnit
} from './components/dsp-utils';
import { Activity } from 'lucide-react';

export default function App() {
  const [components, setComponents] = useState<SignalComponent[]>([
    { id: '1', type: 'cos', coefficient: 2, frequency: 5 },
    { id: '2', type: 'sin', coefficient: 1.5, frequency: 10 }
  ]);
  const [fs, setFs] = useState(50);
  const [maxFreq, setMaxFreq] = useState(50);
  const [timeUnit, setTimeUnit] = useState<TimeUnit>('s');
  const [filterSettings, setFilterSettings] = useState<FilterSettings>({
    type: 'ideal',
    numCutoffs: 1,
    fc1: 10,
    fc2: 20,
    slope1: 12,
    slope2: 12,
    unit1: 'octave',
    unit2: 'octave'
  });
  const [viewMode, setViewMode] = useState<'waveform' | 'spectrum' | 'sampled' | 'reconstruct'>('waveform');

  const unitScale = timeUnit === 'ms' ? 1000: 1;
  const fsHz = timeUnit === 'ms' ? fs * 1000 : fs;
  const maxFreqHz = timeUnit === 'ms' ? maxFreq * 1000 : maxFreq;
  const filterSettingsHz = useMemo(
    () => ({
      ...filterSettings,
      fc1: filterSettings.fc1 * (timeUnit === 'ms' ? 1000 : 1),
      fc2: filterSettings.fc2 * (timeUnit === 'ms' ? 1000 : 1)
    }),
    [filterSettings, timeUnit]
  );

  const waveformData = useMemo(() => {
    const data: { time: number; value: number }[] = [];
    const duration = timeUnit === 'ms' ? 0.5/1000 : 0.5;
    const points = 500;

    for (let i = 0; i < points; i++) {
      const t = (i / points) * duration;
      data.push({ time: t * unitScale, value: evaluateSignal(components, t, timeUnit) });
    }

    return data;
  }, [components, timeUnit]);

  const sampledData = useMemo(() => {
    return sampleSignal(components, fsHz, 0.5, timeUnit);
  }, [components, fsHz, timeUnit]);

  const displayedSamples = useMemo(() => {
    return sampledData.map((sample) => ({
      time: sample.time * unitScale,
      value: sample.value
    }));
  }, [sampledData, unitScale]);

  const spectrum = useMemo(() => {
    return computeSpectrum(components, timeUnit);
  }, [components, timeUnit]);

   const preFilteredSpectrum = useMemo(() => {
    return applyFilterToSpectrum(spectrum, fsHz, filterSettingsHz);
  }, [spectrum, fsHz, filterSettingsHz]);
  
  const sampledSpectrum = useMemo(() => {
    return computeSampledSpectrum(preFilteredSpectrum, fsHz);
  }, [preFilteredSpectrum, fsHz]);

  const nyquistCheck = useMemo(() => {
    return checkNyquist(components, fsHz, timeUnit);
  }, [components, fsHz, timeUnit]);

  const reconstructedSpectrum = useMemo(() => {
  const nyquistFreq = fsHz / 2;
  return sampledSpectrum
    .filter(line => Math.abs(line.frequency) <= nyquistFreq)
    .map(line => ({
      ...line,
      // CHIA fs ĐỂ TRIỆT TIÊU HỆ SỐ KHUẾCH ĐẠI KHI LẤY MẪU
      magnitude: line.magnitude * (1 / fsHz),
      re: (line.re ?? 0) * (1 / fsHz),
      im: (line.im ?? 0) * (1 / fsHz)
    }));
  }, [sampledSpectrum, fsHz]);

  const reconstructedData = useMemo(() => {

  const reconstructFn =
    reconstructSignal(reconstructedSpectrum);

  const data: { time: number; value: number }[] = [];

  const duration = timeUnit === 'ms' ? 0.5/1000 : 0.5;
  const points = 500;

  for (let i = 0; i < points; i++) {

    const t = (i / points) * duration;

    data.push({
      time: t * unitScale,
      value: reconstructFn(t)
    });
  }

  return data;

}, [
  reconstructedSpectrum,
  unitScale
]);

  return (
    <div className="min-h-screen w-full overflow-auto relative">
      <div
        className="fixed inset-0 -z-10"
        style={{
          background: 'linear-gradient(135deg, var(--glass-bg-start) 0%, var(--glass-bg-mid) 50%, var(--glass-bg-end) 100%)'
        }}
      />

      <div className="absolute inset-0 -z-10 opacity-30">
        <div className="absolute top-20 left-20 w-96 h-96 rounded-full bg-[var(--glass-neon-blue)] blur-[120px] animate-pulse" />
        <div className="absolute bottom-20 right-20 w-96 h-96 rounded-full bg-[var(--glass-purple)] blur-[120px] animate-pulse" style={{ animationDelay: '1s' }} />
      </div>

      <div className="relative z-10 container mx-auto px-6 py-8">
        <motion.header
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 text-center"
        >
          <div className="flex items-center justify-center gap-3 mb-2">
            <Activity className="w-10 h-10 text-[var(--glass-neon-cyan)]" style={{ filter: 'drop-shadow(0 0 12px rgba(0,212,255,0.8))' }} />
            <h1 className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-[var(--glass-neon-cyan)] via-[var(--glass-purple)] to-[var(--glass-pink)]">
              DSP Signal Analyzer
            </h1>
          </div>
          <p className="text-white/60 text-lg">Interactive Sampling & Reconstruction Simulator</p>
        </motion.header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
          >
            <SignalInput components={components} onComponentsChange={setComponents} timeUnit={timeUnit} />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <SystemConfig
              fs={fs}
              onFsChange={setFs}
              maxFreq={maxFreq}
              onMaxFreqChange={setMaxFreq}
              timeUnit={timeUnit}
              onTimeUnitChange={setTimeUnit}
              filterSettings={filterSettings}
              onFilterSettingsChange={setFilterSettings}
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            <NyquistChecker
              satisfied={nyquistCheck.satisfied}
              fmax={nyquistCheck.fmax}
              minFs={nyquistCheck.minFs}
              currentFs={fs}
              timeUnit={timeUnit}
            />
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mb-6"
        >
          <GlassCard>
            <div className="flex flex-wrap gap-2 mb-4">
              {[
                { key: 'waveform', label: 'Original Signal x(t)' },
                { key: 'spectrum', label: 'Original Spectrum' },
                { key: 'sampled', label: 'Sampled Spectrum' },
                { key: 'reconstruct', label: 'Reconstruction' }
              ].map((mode) => (
                <button
                  key={mode.key}
                  onClick={() => setViewMode(mode.key as any)}
                  className={`
                    px-4 py-2 rounded-xl text-sm transition-all duration-300
                    ${viewMode === mode.key
                      ? 'bg-gradient-to-r from-[var(--glass-neon-blue)] to-[var(--glass-purple)] text-white shadow-[0_0_20px_rgba(0,212,255,0.5)]'
                      : 'bg-white/5 text-white/70 border border-white/20 hover:bg-white/10'
                    }
                  `}
                >
                  {mode.label}
                </button>
              ))}
            </div>

            <motion.div
              key={viewMode}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
            >
              {viewMode === 'waveform' && (
                <WaveformChart
                  data={waveformData}
                  samples={displayedSamples}
                  title="Original Signal x(t)"
                  showSamples={true}
                  timeUnit={timeUnit}
                />
              )}

              {viewMode === 'spectrum' && (
                <SpectrumChart
                  spectrum={spectrum}
                  title="Original Signal Spectrum"
                  maxFreq={maxFreqHz}
                  frequencyUnit={timeUnit}
                />
              )}

              {viewMode === 'sampled' && (
                <SpectrumChart
                  spectrum={sampledSpectrum}
                  title={`Sampled Spectrum (Fs = ${fs} ${timeUnit === 'ms' ? 'kHz' : 'Hz'})`}
                  maxFreq={maxFreqHz}
                  frequencyUnit={timeUnit}
                />
              )}

              {viewMode === 'reconstruct' && (
                <div className="space-y-6">
                  <WaveformChart
                    data={reconstructedData}
                    reconstructed={reconstructedData || undefined}
                    title={`Reconstruction (${filterSettings.type} filter)`}
                    showSamples={false}
                    timeUnit={timeUnit}
                  />
                  <SpectrumChart
                    spectrum={reconstructedSpectrum}
                    title={`Reconstruction Spectrum (${filterSettings.type} filter)`}
                    maxFreq={maxFreqHz}
                    frequencyUnit={timeUnit}
                  />
                </div>
              )}
            </motion.div>
          </GlassCard>
        </motion.div>

        {viewMode === 'sampled' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center"
          >
            <GlassCard className="inline-block">
              <p className="text-sm text-white/70">
                Sampled values: x[n] = x(n/Fs) for n = 0, 1, 2, ...
              </p>
              <p className="text-xs text-white/50 mt-1">
                First 5 samples: {sampledData.slice(0, 5).map((s, i) => `x[${i}]=${s.value.toFixed(3)}`).join(', ')}
              </p>
            </GlassCard>
          </motion.div>
        )}
      </div>
    </div>
  );
}