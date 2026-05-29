import { CheckCircle2, XCircle, AlertTriangle } from 'lucide-react';
import { GlassCard } from './GlassCard';

interface NyquistCheckerProps {
  satisfied: boolean;
  fmax: number;
  minFs: number;
  currentFs: number;
  timeUnit?: 's' | 'ms';
}

export function NyquistChecker({ satisfied, fmax, minFs, currentFs, timeUnit = 's' }: NyquistCheckerProps) {
  const displayScale = timeUnit === 'ms' ? 1 / 1000 : 1;
  const unitLabel = timeUnit === 'ms' ? 'kHz' : 'Hz';

  return (
    <GlassCard className={satisfied ? 'border-[var(--glass-electric-green)]/50' : 'border-[var(--glass-pink)]/50'}>
      <div className="flex items-start gap-4">
        <div className={`
          p-3 rounded-2xl
          ${satisfied
            ? 'bg-[var(--glass-electric-green)]/20 shadow-[0_0_24px_rgba(0,255,136,0.4)]'
            : 'bg-[var(--glass-pink)]/20 shadow-[0_0_24px_rgba(236,72,153,0.4)]'
          }
        `}>
          {satisfied ? (
            <CheckCircle2 className="w-6 h-6 text-[var(--glass-electric-green)]" />
          ) : (
            <XCircle className="w-6 h-6 text-[var(--glass-pink)]" />
          )}
        </div>

        <div className="flex-1">
          <h3 className="mb-2 text-white/90">Nyquist Condition</h3>

          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-white/70">
              <span>Maximum Frequency (Fmax):</span>
              <span className="font-mono text-white/90">{(fmax * displayScale).toFixed(2)} {unitLabel}</span>
            </div>

            <div className="flex justify-between text-white/70">
              <span>Minimum Fs (2·Fmax):</span>
              <span className="font-mono text-white/90">{(minFs * displayScale).toFixed(2)} {unitLabel}</span>
            </div>

            <div className="flex justify-between text-white/70">
              <span>Current Fs:</span>
              <span className={`font-mono ${satisfied ? 'text-[var(--glass-electric-green)]' : 'text-[var(--glass-pink)]'}`}>
                {currentFs.toFixed(2)} {unitLabel}
              </span>
            </div>

            <div className={`
              mt-4 p-3 rounded-xl flex items-start gap-2
              ${satisfied
                ? 'bg-[var(--glass-electric-green)]/10 border border-[var(--glass-electric-green)]/30'
                : 'bg-[var(--glass-pink)]/10 border border-[var(--glass-pink)]/30'
              }
            `}>
              {satisfied ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-[var(--glass-electric-green)] mt-0.5 flex-shrink-0" />
                  <div>
                    <div className="text-[var(--glass-electric-green)] mb-1">
                      Nyquist Condition Satisfied
                    </div>
                    <div className="text-xs text-white/60">
                      The sampling frequency is sufficient to avoid aliasing. Signal can be perfectly reconstructed.
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <AlertTriangle className="w-4 h-4 text-[var(--glass-pink)] mt-0.5 flex-shrink-0" />
                  <div>
                    <div className="text-[var(--glass-pink)] mb-1">
                      Nyquist Condition NOT Satisfied
                    </div>
                    <div className="text-xs text-white/60">
                      Aliasing will occur! Increase Fs to at least {(minFs * displayScale).toFixed(2)} {unitLabel} for proper reconstruction.
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </GlassCard>
  );
}
