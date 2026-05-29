import { useState, type ChangeEvent } from 'react';
import { Plus, X } from 'lucide-react';
import { GlassCard } from './GlassCard';
import { SignalComponent } from './dsp-utils';

interface SignalInputProps {
  components: SignalComponent[];
  onComponentsChange: (components: SignalComponent[]) => void;
  timeUnit: 's' | 'ms';
}

export function SignalInput({ components, onComponentsChange, timeUnit }: SignalInputProps) {
  const [newCoeff, setNewCoeff] = useState('1');
  const [newFreq, setNewFreq] = useState('5');
  const [newType, setNewType] = useState<'sin' | 'cos' | 'sin2'>('sin');

  const addComponent = () => {
    const coefficient = parseFloat(newCoeff) || 0;
    const frequency = parseFloat(newFreq) || 0;

    if (coefficient !== 0 && frequency > 0) {
      const newComponent: SignalComponent = {
        id: Math.random().toString(36).substr(2, 9),
        type: newType,
        coefficient,
        frequency
      };

      onComponentsChange([...components, newComponent]);
      setNewCoeff('1');
      setNewFreq('5');
    }
  };

  const removeComponent = (id: string) => {
    onComponentsChange(components.filter(c => c.id !== id));
  };

  const formatComponent = (comp: SignalComponent) => {
    const sign = comp.coefficient >= 0 ? '+' : '';
    const coeff = Math.abs(comp.coefficient) === 1 ? '' : `${Math.abs(comp.coefficient)}·`;
    const unitLabel = timeUnit === 'ms' ? 'kHz' : 'Hz';
    const timeLabel = timeUnit === 'ms' ? 'ms' : 's';

    if (comp.type === 'sin') {
      return `${sign}${coeff}sin(2π·${comp.frequency}${unitLabel}·t${timeLabel})`;
    } else if (comp.type === 'cos') {
      return `${sign}${coeff}cos(2π·${comp.frequency}${unitLabel}·t${timeLabel})`;
    } else {
      return `${sign}${coeff}sin²(2π·${comp.frequency}${unitLabel}·t${timeLabel})`;
    }
  };

  return (
    <GlassCard glow>
      <h2 className="mb-4 text-transparent bg-clip-text bg-gradient-to-r from-[var(--glass-neon-cyan)] to-[var(--glass-purple)]">
        Signal Input
      </h2>

      <div className="mb-4">
        <div className="text-sm text-white/70 mb-2">x(t) = </div>
        <div className="flex flex-wrap gap-2">
          {components.length === 0 && (
            <div className="text-white/40 italic">No components yet</div>
          )}
          {components.map((comp, index) => (
            <div
              key={comp.id}
              className="group relative px-3 py-1.5 rounded-xl bg-white/5 border border-[var(--glass-neon-blue)]/30
                         backdrop-blur-sm hover:bg-white/10 transition-all duration-200
                         hover:shadow-[0_0_20px_rgba(0,212,255,0.4)]"
            >
              <span className="text-sm text-white/90 font-mono">
                {formatComponent(comp)}
              </span>
              <button
                onClick={() => removeComponent(comp.id)}
                className="absolute -top-2 -right-2 p-1 rounded-full bg-[var(--glass-pink)]
                          opacity-0 group-hover:opacity-100 transition-opacity duration-200
                          hover:scale-110"
              >
                <X className="w-3 h-3 text-white" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="block text-xs text-white/60 mb-1">Type</label>
            <select
              value={newType}
              onChange={(e: ChangeEvent<HTMLSelectElement>) => setNewType(e.target.value as 'sin' | 'cos' | 'sin2')}
              className="w-full px-3 py-2 rounded-xl bg-white/10 border border-white/20
                       text-white backdrop-blur-sm focus:outline-none focus:border-[var(--glass-neon-cyan)]
                       transition-all duration-200"
            >
              <option value="sin">sin</option>
              <option value="cos">cos</option>
              <option value="sin2">sin²</option>
            </select>
          </div>

          <div>
            <label className="block text-xs text-white/60 mb-1">Coefficient</label>
            <input
              type="number"
              step="0.1"
              value={newCoeff}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setNewCoeff(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-white/10 border border-white/20
                       text-white backdrop-blur-sm focus:outline-none focus:border-[var(--glass-neon-cyan)]
                       transition-all duration-200"
              placeholder="1"
            />
          </div>

          <div>
            <label className="block text-xs text-white/60 mb-1">
              Frequency ({timeUnit === 'ms' ? 'kHz' : 'Hz'})
            </label>
            <input
              type="number"
              step="0.5"
              value={newFreq}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setNewFreq(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-white/10 border border-white/20
                       text-white backdrop-blur-sm focus:outline-none focus:border-[var(--glass-neon-cyan)]
                       transition-all duration-200"
              placeholder="5"
            />
          </div>
        </div>

        <button
          onClick={addComponent}
          className="w-full px-4 py-2 rounded-xl bg-gradient-to-r from-[var(--glass-neon-blue)] to-[var(--glass-purple)]
                   text-white flex items-center justify-center gap-2
                   hover:shadow-[0_0_30px_rgba(0,212,255,0.5)] transition-all duration-300
                   hover:scale-[1.02]"
        >
          <Plus className="w-4 h-4" />
          Add Component
        </button>
      </div>
    </GlassCard>
  );
}
