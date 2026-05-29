import { Sliders } from 'lucide-react';
import type { ChangeEvent } from 'react';
import { GlassCard } from './GlassCard';
import { FilterSettings, TimeUnit } from './dsp-utils';

interface SystemConfigProps {
  fs: number;
  onFsChange: (fs: number) => void;
  maxFreq: number;
  onMaxFreqChange: (maxFreq: number) => void;
  timeUnit: TimeUnit;
  onTimeUnitChange: (timeUnit: TimeUnit) => void;
  filterSettings: FilterSettings;
  onFilterSettingsChange: (settings: FilterSettings) => void;
}

export function SystemConfig({
  fs,
  onFsChange,
  maxFreq,
  onMaxFreqChange,
  timeUnit,
  onTimeUnitChange,
  filterSettings,
  onFilterSettingsChange
}: SystemConfigProps) {
  const unitLabel = timeUnit === 'ms' ? 'kHz' : 'Hz';

  return (
    <GlassCard>
      <div className="flex items-center gap-2 mb-4">
        <Sliders className="w-5 h-5 text-[var(--glass-neon-cyan)]" />
        <h2 className="text-transparent bg-clip-text bg-gradient-to-r from-[var(--glass-neon-cyan)] to-[var(--glass-purple)]">
          System Configuration
        </h2>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm text-white/70 mb-2">
            Sampling Frequency (Fs): {fs.toFixed(2)} {unitLabel}
          </label>
          <input
            type="range"
            min="1"
            max="100"
            step="1"
            value={fs}
            onChange={(e: ChangeEvent<HTMLInputElement>) => onFsChange(parseFloat(e.target.value))}
            className="w-full h-2 rounded-full appearance-none cursor-pointer
                     bg-white/10 accent-[var(--glass-neon-cyan)]
                     [&::-webkit-slider-thumb]:appearance-none
                     [&::-webkit-slider-thumb]:w-4
                     [&::-webkit-slider-thumb]:h-4
                     [&::-webkit-slider-thumb]:rounded-full
                     [&::-webkit-slider-thumb]:bg-gradient-to-r
                     [&::-webkit-slider-thumb]:from-[var(--glass-neon-blue)]
                     [&::-webkit-slider-thumb]:to-[var(--glass-purple)]
                     [&::-webkit-slider-thumb]:shadow-[0_0_12px_rgba(0,212,255,0.8)]
                     [&::-webkit-slider-thumb]:cursor-pointer"
          />
        </div>

        <div>
          <label className="block text-sm text-white/70 mb-2">
            Time Unit
          </label>
          <div className="grid grid-cols-2 gap-2">
            {(['s', 'ms'] as const).map((unit) => (
              <button
                key={unit}
                onClick={() => onTimeUnitChange(unit)}
                className={
                  `px-3 py-2 rounded-xl text-sm transition-all duration-300
                  ${timeUnit === unit
                    ? 'bg-gradient-to-r from-[var(--glass-neon-blue)] to-[var(--glass-purple)] text-white shadow-[0_0_20px_rgba(0,212,255,0.5)]'
                    : 'bg-white/5 text-white/60 border border-white/20 hover:bg-white/10'
                  }`
                }
              >
                t:{unit}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm text-white/70 mb-2">
            Spectrum Range: ±{maxFreq} {unitLabel}
          </label>
          <input
            type="range"
            min="10"
            max="100"
            step="5"
            value={maxFreq}
            onChange={(e: ChangeEvent<HTMLInputElement>) => onMaxFreqChange(parseFloat(e.target.value))}
            className="w-full h-2 rounded-full appearance-none cursor-pointer
                     bg-white/10 accent-[var(--glass-neon-cyan)]
                     [&::-webkit-slider-thumb]:appearance-none
                     [&::-webkit-slider-thumb]:w-4
                     [&::-webkit-slider-thumb]:h-4
                     [&::-webkit-slider-thumb]:rounded-full
                     [&::-webkit-slider-thumb]:bg-gradient-to-r
                     [&::-webkit-slider-thumb]:from-[var(--glass-neon-blue)]
                     [&::-webkit-slider-thumb]:to-[var(--glass-purple)]
                     [&::-webkit-slider-thumb]:shadow-[0_0_12px_rgba(0,212,255,0.8)]
                     [&::-webkit-slider-thumb]:cursor-pointer"
          />
        </div>

        <div>
          <label className="block text-sm text-white/70 mb-2">
            Select PreFilter
          </label>
          <div className="grid grid-cols-3 gap-2">
            {(['none', 'ideal', 'practical'] as const).map((type) => (
              <button
                key={type}
                onClick={() => onFilterSettingsChange({ ...filterSettings, type })}
                className={`
                  px-3 py-2 rounded-xl text-sm transition-all duration-300
                  ${filterSettings.type === type
                    ? 'bg-gradient-to-r from-[var(--glass-neon-blue)] to-[var(--glass-purple)] text-white shadow-[0_0_20px_rgba(0,212,255,0.5)]'
                    : 'bg-white/5 text-white/60 border border-white/20 hover:bg-white/10'
                  }
                `}
              >
                {type.charAt(0).toUpperCase() + type.slice(1)}
              </button>
            ))}
          </div>

          {filterSettings.type === 'ideal' && (
            <div className="mt-4 text-sm text-white/60">
              Ideal lowpass: fc = Fs/2 = {(fs / 2).toFixed(2)} {unitLabel}. Frequencies above this cutoff are removed.
            </div>
          )}

          {filterSettings.type === 'practical' && (
            <div className="space-y-4 mt-4">
              <div>
                <label className="block text-sm text-white/70 mb-2">Cutoff stages</label>
                <div className="grid grid-cols-2 gap-2">
                  {[1, 2].map((count) => (
                    <button
                      key={count}
                      onClick={() => onFilterSettingsChange({ ...filterSettings, numCutoffs: count as 1 | 2 })}
                      className={`
                        px-3 py-2 rounded-xl text-sm transition-all duration-300
                        ${filterSettings.numCutoffs === count
                          ? 'bg-gradient-to-r from-[var(--glass-neon-blue)] to-[var(--glass-purple)] text-white shadow-[0_0_20px_rgba(0,212,255,0.5)]'
                          : 'bg-white/5 text-white/60 border border-white/20 hover:bg-white/10'
                        }`
                      }
                    >
                      {count} fc
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-white/60 mb-1">fc1</label>
                  <input
                    type="range"
                    min="1"
                    max={Math.max(5, Math.floor(fs / 2))}
                    step="1"
                    value={filterSettings.fc1}
                    onChange={(e: ChangeEvent<HTMLInputElement>) => onFilterSettingsChange({ ...filterSettings, fc1: parseFloat(e.target.value) })}
                    className="w-full h-2 rounded-full appearance-none cursor-pointer bg-white/10 accent-[var(--glass-neon-cyan)]"
                  />
                  <div className="text-xs text-white/60 mt-1">{filterSettings.fc1.toFixed(1)} {unitLabel}</div>
                </div>
                <div>
                  <label className="block text-xs text-white/60 mb-1">Slope 1</label>
                  <div className="grid grid-cols-2 gap-2">
                    {(['octave', 'decade'] as const).map((unit) => (
                      <button
                        key={unit}
                        onClick={() => onFilterSettingsChange({ ...filterSettings, unit1: unit })}
                        className={`
                          px-3 py-2 rounded-xl text-xs transition-all duration-300
                          ${filterSettings.unit1 === unit
                            ? 'bg-gradient-to-r from-[var(--glass-neon-blue)] to-[var(--glass-purple)] text-white'
                            : 'bg-white/5 text-white/60 border border-white/20 hover:bg-white/10'
                          }`
                        }
                      >
                        dB/{unit}
                      </button>
                    ))}
                  </div>
                  <input
                    type="number"
                    min="1"
                    max="80"
                    step="1"
                    value={filterSettings.slope1}
                    onChange={(e: ChangeEvent<HTMLInputElement>) => onFilterSettingsChange({ ...filterSettings, slope1: parseFloat(e.target.value) })}
                    className="mt-2 w-full px-3 py-2 rounded-xl bg-white/10 border border-white/20 text-white backdrop-blur-sm focus:outline-none focus:border-[var(--glass-neon-cyan)] transition-all duration-200"
                  />
                </div>
              </div>

              {filterSettings.numCutoffs === 2 && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-white/60 mb-1">fc2</label>
                      <input
                        type="range"
                        min={Math.max(1, filterSettings.fc1 + 1)}
                        max={Math.max(5, Math.floor(fs / 2))}
                        step="1"
                        value={filterSettings.fc2}
                        onChange={(e: ChangeEvent<HTMLInputElement>) => onFilterSettingsChange({ ...filterSettings, fc2: parseFloat(e.target.value) })}
                        className="w-full h-2 rounded-full appearance-none cursor-pointer bg-white/10 accent-[var(--glass-neon-cyan)]"
                      />
                      <div className="text-xs text-white/60 mt-1">{filterSettings.fc2.toFixed(1)} {unitLabel}</div>
                    </div>
                    <div>
                      <label className="block text-xs text-white/60 mb-1">Slope 2</label>
                      <div className="grid grid-cols-2 gap-2">
                        {(['octave', 'decade'] as const).map((unit) => (
                          <button
                            key={unit}
                            onClick={() => onFilterSettingsChange({ ...filterSettings, unit2: unit })}
                            className={`
                              px-3 py-2 rounded-xl text-xs transition-all duration-300
                              ${filterSettings.unit2 === unit
                                ? 'bg-gradient-to-r from-[var(--glass-neon-blue)] to-[var(--glass-purple)] text-white'
                                : 'bg-white/5 text-white/60 border border-white/20 hover:bg-white/10'
                              }`
                            }
                          >
                            dB/{unit}
                          </button>
                        ))}
                      </div>
                      <input
                        type="number"
                        min="1"
                        max="80"
                        step="1"
                        value={filterSettings.slope2}
                        onChange={(e: ChangeEvent<HTMLInputElement>) => onFilterSettingsChange({ ...filterSettings, slope2: parseFloat(e.target.value) })}
                        className="mt-2 w-full px-3 py-2 rounded-xl bg-white/10 border border-white/20 text-white backdrop-blur-sm focus:outline-none focus:border-[var(--glass-neon-cyan)] transition-all duration-200"
                      />
                    </div>
                  </div>

                  <div className="text-xs text-white/60">
                    Frequencies above fc2 are removed. The response is built from the first stage slope and additional attenuation above fc2.
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </GlassCard>
  );
}
