export interface SignalComponent {
  id: string;
  type: 'sin' | 'cos' | 'sin2';
  coefficient: number;
  frequency: number;
}

export type TimeUnit = 's' | 'ms';

export function getEffectiveFrequency(comp: SignalComponent, timeUnit: TimeUnit): number {
  return timeUnit === 'ms' ? comp.frequency * 1000 : comp.frequency;
}

export function evaluateSignal(components: SignalComponent[], t: number, timeUnit: TimeUnit = 's'): number {
  return components.reduce((sum, comp) => {
    const omega = 2 * Math.PI * getEffectiveFrequency(comp, timeUnit);
    switch (comp.type) {
      case 'sin':
        return sum + comp.coefficient * Math.sin(omega * t);
      case 'cos':
        return sum + comp.coefficient * Math.cos(omega * t);
      case 'sin2':
        const sinVal = Math.sin(omega * t);
        return sum + comp.coefficient * sinVal * sinVal;
      default:
        return sum;
    }
  }, 0);
}

export function sampleSignal(
  components: SignalComponent[],
  fs: number,
  duration: number,
  timeUnit: TimeUnit = 's'
): { time: number; value: number }[] {
  const samples: { time: number; value: number }[] = [];
  const numSamples = Math.floor(fs * duration);

  for (let n = 0; n < numSamples; n++) {
    const t = n / fs;
    samples.push({ time: t, value: evaluateSignal(components, t, timeUnit) });
  }

  return samples;
}

export interface SpectrumLine {
  frequency: number;
  magnitude: number;
  phase: number;
  isReal: boolean;
  re?: number;
  im?: number;
}

export function computeSpectrum(components: SignalComponent[], timeUnit: TimeUnit = 's'): SpectrumLine[] {
  const lines: SpectrumLine[] = [];

  components.forEach(comp => {
    const freq = getEffectiveFrequency(comp, timeUnit);
    const coeff = comp.coefficient;

    if (comp.type === 'sin') {
      const imPos = -coeff / 2;
      const imNeg = coeff / 2;
      lines.push({
        frequency: freq,
        magnitude: Math.hypot(0, imPos),
        phase: Math.atan2(imPos, 0),
        isReal: false,
        re: 0,
        im: imPos
      });
      lines.push({
        frequency: -freq,
        magnitude: Math.hypot(0, imNeg),
        phase: Math.atan2(imNeg, 0),
        isReal: false,
        re: 0,
        im: imNeg
      });
    } else if (comp.type === 'cos') {
      const re = coeff / 2;
      lines.push({
        frequency: freq,
        magnitude: Math.abs(re),
        phase: re >= 0 ? 0 : Math.PI,
        isReal: true,
        re,
        im: 0
      });
      lines.push({
        frequency: -freq,
        magnitude: Math.abs(re),
        phase: re >= 0 ? 0 : Math.PI,
        isReal: true,
        re,
        im: 0
      });
    } else if (comp.type === 'sin2') {
      const re0 = coeff / 2;
      const reSide = -coeff / 4;
      lines.push({
        frequency: 0,
        magnitude: Math.abs(re0),
        phase: re0 >= 0 ? 0 : Math.PI,
        isReal: true,
        re: re0,
        im: 0
      });
      lines.push({
        frequency: 2 * freq,
        magnitude: Math.abs(reSide),
        phase: reSide >= 0 ? 0 : Math.PI,
        isReal: true,
        re: reSide,
        im: 0
      });
      lines.push({
        frequency: -2 * freq,
        magnitude: Math.abs(reSide),
        phase: reSide >= 0 ? 0 : Math.PI,
        isReal: true,
        re: reSide,
        im: 0
      });
    }
  });

  return lines.sort((a, b) => a.frequency - b.frequency);
}

export function computeSampledSpectrum(
  spectrum: SpectrumLine[],
  fs: number
): SpectrumLine[] {
  const byFreq = new Map<number, { re: number; im: number }>();
  const freqEps = 1e-6;
  const quantizeFreq = (f: number) => Math.round(f / freqEps) * freqEps;

  spectrum.forEach((line) => {
    const baseRe = (line.re ?? (line.magnitude * Math.cos(line.phase))) * fs;
    const baseIm = (line.im ?? (line.magnitude * Math.sin(line.phase))) * fs;

    for (let k = -10; k <= 10; k++) {
      const aliasedFreq = quantizeFreq(line.frequency + k * fs);
      const existing = byFreq.get(aliasedFreq);
      if (existing) {
        existing.re += baseRe;
        existing.im += baseIm;
      } else {
        byFreq.set(aliasedFreq, { re: baseRe, im: baseIm });
      }
    }
  });

  const merged: SpectrumLine[] = [];
  byFreq.forEach((amp, frequency) => {
    const magnitude = Math.hypot(amp.re, amp.im);
    if (magnitude <= 1e-12) return;
    const phase = Math.atan2(amp.im, amp.re);
    merged.push({
      frequency,
      magnitude,
      phase,
      isReal: Math.abs(amp.im) <= 1e-10,
      re: amp.re,
      im: amp.im
    });
  });

  return merged.sort((a, b) => a.frequency - b.frequency);
}

export function getMaxFrequency(components: SignalComponent[], timeUnit: TimeUnit = 's'): number {
  if (components.length === 0) return 0;

  return Math.max(...components.map(comp => {
    if (comp.type === 'sin2') {
      return 2 * getEffectiveFrequency(comp, timeUnit);
    }
    return getEffectiveFrequency(comp, timeUnit);
  }));
}

export function checkNyquist(components: SignalComponent[], fs: number, timeUnit: TimeUnit = 's'): {
  satisfied: boolean;
  fmax: number;
  minFs: number;
} {
  const fmax = getMaxFrequency(components, timeUnit);
  const minFs = 2 * fmax;

  return {
    satisfied: fs >= minFs,
    fmax,
    minFs
  };
}

export interface FilterSettings {
  type: 'none' | 'ideal' | 'practical';
  numCutoffs: 1 | 2;
  fc1: number;
  fc2: number;
  slope1: number;
  slope2: number;
  unit1: 'octave' | 'decade';
  unit2: 'octave' | 'decade';
}

export function computeFilterTransferFunction(
  frequency: number,
  fs: number,
  settings: FilterSettings
): number {
  const absFreq = Math.abs(frequency);

  if (settings.type === 'none') {
    return 1;
  }

  if (settings.type === 'ideal') {
    const fc = fs / 2;
    return absFreq <= fc ? 1 : 0;
  }

  if (settings.type === 'practical') {
    const { fc1, fc2, slope1, slope2, unit1, unit2, numCutoffs } = settings;

    if (absFreq <= fc1) {
      return 1;
    }

    if (numCutoffs === 1) {
      const logBase1 = unit1 === 'octave' ? Math.log2 : Math.log10;
      const ratio = logBase1(absFreq / fc1);
      return Math.pow(10, -(slope1 * ratio) / 20);
    } else {
      const logBase1 = unit1 === 'octave' ? Math.log2 : Math.log10;
      const logBase2 = unit2 === 'octave' ? Math.log2 : Math.log10;

      if (absFreq <= fc2) {
        const ratio = logBase1(absFreq / fc1);
        return Math.pow(10, -(slope1 * ratio) / 20);
      } else {
        const attenuationAtFc2 = slope1 * logBase1(fc2 / fc1);
        const additionalAttenuation = slope2 * logBase2(absFreq / fc2);
        const totalAttenuation = attenuationAtFc2 + additionalAttenuation;
        return Math.pow(10, -totalAttenuation / 20);
      }
    }
  }

  return 1;
}

export function applyFilterToSpectrum(
  spectrum: SpectrumLine[],
  fs: number,
  settings: FilterSettings
): SpectrumLine[] {

  return spectrum.map(line => {
    const gain = computeFilterTransferFunction(
      line.frequency,
      fs,
      settings
    );

    const re = (line.re ?? 0) * gain;
    const im = (line.im ?? 0) * gain;

    return {
      ...line,
      magnitude: Math.hypot(re, im),
      phase: Math.atan2(im, re),
      re,
      im
    };
  });
}

export function reconstructSignal(
  spectrum: SpectrumLine[]
): (t: number) => number {

  return (t: number) => {
    let sum = 0;

    spectrum.forEach(line => {
      const re =
        line.re ?? line.magnitude * Math.cos(line.phase);

      const im =
        line.im ?? line.magnitude * Math.sin(line.phase);

      const omega = 2 * Math.PI * line.frequency;

      sum += re * Math.cos(omega * t)
           - im * Math.sin(omega * t);
    });

    return sum;
  };
}