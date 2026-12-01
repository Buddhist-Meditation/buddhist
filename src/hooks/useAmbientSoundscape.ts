import { useCallback, useEffect, useRef, useState } from "react";
import type { SoundChannelId, SoundLevels } from "../types/sanctuary";

export interface SoundChannelMeta {
  id: SoundChannelId;
  nameSi: string;
  nameEn: string;
  nameZh: string;
  defaultLevel: number;
}

export const SOUND_CHANNELS: SoundChannelMeta[] = [
  {
    id: "breeze",
    nameSi: "මඳ සුළඟ",
    nameEn: "Gentle Breeze",
    nameZh: "微风拂林",
    defaultLevel: 44,
  },
  {
    id: "drizzle",
    nameSi: "සිහින් වැහි පොද",
    nameEn: "Soft Drizzle",
    nameZh: "细雨轻洒",
    defaultLevel: 38,
  },
  {
    id: "stream",
    nameSi: "සිහින් දිය දහර",
    nameEn: "Calm Brook",
    nameZh: "林间清溪",
    defaultLevel: 32,
  },
  {
    id: "birds",
    nameSi: "කුරුලු නාද",
    nameEn: "Forest Birds",
    nameZh: "林鸟啁啾",
    defaultLevel: 50,
  },
  {
    id: "crickets",
    nameSi: "රාත්‍රී රැහැයියන්",
    nameEn: "Night Crickets",
    nameZh: "夜间虫鸣",
    defaultLevel: 40,
  },
  {
    id: "bell",
    nameSi: "විහාර ඝණ්ටා දෝංකාරය",
    nameEn: "Temple Bell & Echo",
    nameZh: "寺院钟磬余韵",
    defaultLevel: 42,
  },
  {
    id: "chimes",
    nameSi: "සිහින් සීනු නාද",
    nameEn: "Soft Shrine Chimes",
    nameZh: "佛殿风铃清音",
    defaultLevel: 35,
  },
];

export interface SoundscapePreset {
  id: string;
  labelSi: string;
  labelEn: string;
  labelZh: string;
  levels: SoundLevels;
}

export const SOUNDSCAPE_PRESETS: SoundscapePreset[] = [
  {
    id: "forest",
    labelSi: "ආරණ්‍ය",
    labelEn: "Forest",
    labelZh: "林间",
    levels: {
      breeze: 45,
      drizzle: 0,
      stream: 30,
      birds: 52,
      crickets: 0,
      bell: 22,
      chimes: 0,
    },
  },
  {
    id: "drizzle",
    labelSi: "වැහි පොද",
    labelEn: "Drizzle",
    labelZh: "细雨",
    levels: {
      breeze: 32,
      drizzle: 54,
      stream: 26,
      birds: 18,
      crickets: 0,
      bell: 0,
      chimes: 0,
    },
  },
  {
    id: "temple",
    labelSi: "සිද්ධස්ථාන",
    labelEn: "Temple",
    labelZh: "寺院",
    levels: {
      breeze: 28,
      drizzle: 0,
      stream: 0,
      birds: 36,
      crickets: 0,
      bell: 52,
      chimes: 34,
    },
  },
  {
    id: "night",
    labelSi: "රාත්‍රී",
    labelEn: "Night",
    labelZh: "静夜",
    levels: {
      breeze: 28,
      drizzle: 0,
      stream: 22,
      birds: 0,
      crickets: 42,
      bell: 30,
      chimes: 20,
    },
  },
];

const STORAGE_KEY = "sanctuary-soundscape-v2";

const DEFAULT_LEVELS: SoundLevels = { ...SOUNDSCAPE_PRESETS[0].levels };

function loadStoredState(): {
  levels: SoundLevels;
  masterVolume: number;
  activePresetId: string | null;
} {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        levels: DEFAULT_LEVELS,
        masterVolume: 75,
        activePresetId: "forest",
      };
    }
    const parsed = JSON.parse(raw) as Partial<{
      levels: Partial<SoundLevels>;
      masterVolume: number;
      activePresetId: string | null;
    }>;
    const levels: SoundLevels = { ...DEFAULT_LEVELS };
    if (parsed.levels) {
      for (const ch of SOUND_CHANNELS) {
        const val = parsed.levels[ch.id];
        if (typeof val === "number" && Number.isFinite(val)) {
          levels[ch.id] = Math.max(0, Math.min(100, Math.round(val)));
        }
      }
    }
    const masterVolume =
      typeof parsed.masterVolume === "number" && Number.isFinite(parsed.masterVolume)
        ? Math.max(0, Math.min(100, Math.round(parsed.masterVolume)))
        : 75;
    return {
      levels,
      masterVolume,
      activePresetId: parsed.activePresetId ?? null,
    };
  } catch {
    return {
      levels: DEFAULT_LEVELS,
      masterVolume: 75,
      activePresetId: "forest",
    };
  }
}

function createNoiseBuffer(
  ctx: AudioContext,
  type: "pink" | "brown",
  durationSec = 9
): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = Math.floor(sampleRate * durationSec);
  const buffer = ctx.createBuffer(2, length, sampleRate);

  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch);
    if (type === "pink") {
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      let b3 = 0;
      let b4 = 0;
      let b5 = 0;
      let b6 = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.969 * b2 + white * 0.153852;
        b3 = 0.8665 * b3 + white * 0.3104856;
        b4 = 0.55 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.016898;
        const pink = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
        b6 = white * 0.115926;
        data[i] = pink * 0.11;
      }
    } else {
      let lastOut = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        lastOut = (lastOut + 0.02 * white) / 1.02;
        data[i] = lastOut * 3.1;
      }
    }

    const fadeSamples = Math.floor(sampleRate * 0.25);
    for (let i = 0; i < fadeSamples; i++) {
      const t = i / fadeSamples;
      const tailIdx = length - fadeSamples + i;
      const mixed = data[i] * t + data[tailIdx] * (1 - t);
      data[i] = mixed;
      data[tailIdx] = mixed;
    }
  }

  return buffer;
}

interface AudioEngineNodes {
  ctx: AudioContext;
  masterGain: GainNode;
  channelGains: Record<SoundChannelId, GainNode>;
  spaceEchoSend: GainNode;
  stopAllNodes: () => void;
}

function levelToGain(channel: SoundChannelId, pct: number): number {
  const norm = Math.max(0, Math.min(1, pct / 100));
  const curved = Math.pow(norm, 1.6);
  switch (channel) {
    case "breeze":
      return curved * 0.34;
    case "drizzle":
      return curved * 0.22; // Soft gentle drizzle, never loud rain
    case "stream":
      return curved * 0.26; // Calm gentle brook, never roaring waterfall
    case "birds":
      return curved * 0.44;
    case "crickets":
      return curved * 0.18;
    case "bell":
      return curved * 0.62;
    case "chimes":
      return curved * 0.38;
  }
}

export interface UseAmbientSoundscapeResult {
  isPlaying: boolean;
  isAnimated: boolean;
  masterVolume: number;
  levels: SoundLevels;
  activePresetId: string | null;
  hasActiveSound: boolean;
  togglePlay: () => void;
  toggleAnimated: () => void;
  setMasterVolume: (vol: number) => void;
  setChannelLevel: (channel: SoundChannelId, val: number) => void;
  applyPreset: (presetId: string) => void;
  zeroAll: () => void;
}

export function useAmbientSoundscape(): UseAmbientSoundscapeResult {
  const initial = useRef(loadStoredState());

  const [isPlaying, setIsPlaying] = useState(false);
  const [isAnimated, setIsAnimated] = useState(false);
  const [masterVolume, setMasterVolumeState] = useState(
    initial.current.masterVolume
  );
  const [levels, setLevels] = useState<SoundLevels>(initial.current.levels);
  const [activePresetId, setActivePresetId] = useState<string | null>(
    initial.current.activePresetId
  );

  const engineRef = useRef<AudioEngineNodes | null>(null);
  const isPlayingRef = useRef(isPlaying);
  isPlayingRef.current = isPlaying;
  const levelsRef = useRef(levels);
  levelsRef.current = levels;
  const masterVolRef = useRef(masterVolume);
  masterVolRef.current = masterVolume;
  const isAnimatedRef = useRef(isAnimated);
  isAnimatedRef.current = isAnimated;

  const birdTimerRef = useRef<number | null>(null);
  const cricketTimerRef = useRef<number | null>(null);
  const bellTimerRef = useRef<number | null>(null);
  const chimeTimerRef = useRef<number | null>(null);
  const dropTimerRef = useRef<number | null>(null);
  const driftTimerRef = useRef<number | null>(null);
  const driftPhaseRef = useRef(0);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ levels, masterVolume, activePresetId })
      );
    } catch {
      // ignore
    }
  }, [levels, masterVolume, activePresetId]);

  const stopSchedulers = useCallback(() => {
    if (birdTimerRef.current !== null) {
      window.clearTimeout(birdTimerRef.current);
      birdTimerRef.current = null;
    }
    if (cricketTimerRef.current !== null) {
      window.clearTimeout(cricketTimerRef.current);
      cricketTimerRef.current = null;
    }
    if (bellTimerRef.current !== null) {
      window.clearTimeout(bellTimerRef.current);
      bellTimerRef.current = null;
    }
    if (chimeTimerRef.current !== null) {
      window.clearTimeout(chimeTimerRef.current);
      chimeTimerRef.current = null;
    }
    if (dropTimerRef.current !== null) {
      window.clearTimeout(dropTimerRef.current);
      dropTimerRef.current = null;
    }
  }, []);

  const triggerBirdCall = useCallback((engine: AudioEngineNodes) => {
    if (!isPlayingRef.current || levelsRef.current.birds <= 1) return;
    const { ctx, channelGains, spaceEchoSend } = engine;
    if (ctx.state !== "running") return;

    const now = ctx.currentTime + 0.03;
    const notes = 2 + Math.floor(Math.random() * 3);
    const baseFreq = 1600 + Math.random() * 1300;
    const pan = Math.random() * 1.3 - 0.65;

    const panner = ctx.createStereoPanner();
    panner.pan.setValueAtTime(pan, now);
    panner.connect(channelGains.birds);
    panner.connect(spaceEchoSend);

    let t = now;
    for (let i = 0; i < notes; i++) {
      const dur = 0.08 + Math.random() * 0.08;
      const osc = ctx.createOscillator();
      const harm = ctx.createOscillator();
      const harmGain = ctx.createGain();
      const env = ctx.createGain();
      const vib = ctx.createOscillator();
      const vibGain = ctx.createGain();

      osc.type = "sine";
      harm.type = "triangle";
      harmGain.gain.value = 0.12;

      const fStart = baseFreq * (0.9 + Math.random() * 0.24);
      const rising = Math.random() > 0.35;
      const fEnd = rising
        ? fStart * (1.12 + Math.random() * 0.2)
        : fStart * (0.78 + Math.random() * 0.12);

      osc.frequency.setValueAtTime(fStart, t);
      osc.frequency.exponentialRampToValueAtTime(fEnd, t + dur);
      harm.frequency.setValueAtTime(fStart * 2, t);
      harm.frequency.exponentialRampToValueAtTime(fEnd * 2, t + dur);

      vib.frequency.setValueAtTime(20 + Math.random() * 10, t);
      vibGain.gain.setValueAtTime(22, t);
      vib.connect(vibGain);
      vibGain.connect(osc.frequency);

      const peak = 0.14 + Math.random() * 0.1;
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(peak, t + 0.02);
      env.gain.exponentialRampToValueAtTime(0.0001, t + dur);

      osc.connect(env);
      harm.connect(harmGain);
      harmGain.connect(env);
      env.connect(panner);

      osc.start(t);
      harm.start(t);
      vib.start(t);
      osc.stop(t + dur + 0.02);
      harm.stop(t + dur + 0.02);
      vib.stop(t + dur + 0.02);

      t += dur + 0.07 + Math.random() * 0.1;
    }
  }, []);

  const triggerDrizzleDrop = useCallback((engine: AudioEngineNodes) => {
    if (!isPlayingRef.current || levelsRef.current.drizzle <= 1) return;
    const { ctx, channelGains, spaceEchoSend } = engine;
    if (ctx.state !== "running") return;

    const now = ctx.currentTime + 0.01;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    const panner = ctx.createStereoPanner();

    const f0 = 650 + Math.random() * 650;
    osc.type = "sine";
    osc.frequency.setValueAtTime(f0, now);
    osc.frequency.exponentialRampToValueAtTime(f0 * 1.45, now + 0.045);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.022 + Math.random() * 0.018, now + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);

    panner.pan.setValueAtTime(Math.random() * 1.6 - 0.8, now);

    osc.connect(env);
    env.connect(panner);
    panner.connect(channelGains.drizzle);
    panner.connect(spaceEchoSend);

    osc.start(now);
    osc.stop(now + 0.065);
  }, []);

  const triggerCricketChirp = useCallback((engine: AudioEngineNodes) => {
    if (!isPlayingRef.current || levelsRef.current.crickets <= 1) return;
    const { ctx, channelGains } = engine;
    if (ctx.state !== "running") return;

    const now = ctx.currentTime + 0.02;
    const panner = ctx.createStereoPanner();
    panner.pan.setValueAtTime(Math.random() * 1.4 - 0.7, now);
    panner.connect(channelGains.crickets);

    const carrierFreq = 3500 + Math.random() * 550;
    const pulses = 3 + Math.floor(Math.random() * 2);

    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(carrierFreq, now);

    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 4400;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);

    let t = now;
    for (let i = 0; i < pulses; i++) {
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(0.055, t + 0.012);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 0.036);
      t += 0.05;
    }

    osc.connect(lp);
    lp.connect(env);
    env.connect(panner);

    osc.start(now);
    osc.stop(t + 0.02);
  }, []);

  // Authentic struck bronze temple bell / metal gong with natural shimmer & fading echo (ඝණ්ටාර හඬ හා දෝංකාරය)
  const triggerTempleBell = useCallback((engine: AudioEngineNodes) => {
    if (!isPlayingRef.current || levelsRef.current.bell <= 1) return;
    const { ctx, channelGains, spaceEchoSend } = engine;
    if (ctx.state !== "running") return;

    const now = ctx.currentTime + 0.025;
    const fundamentals = [174.61, 196.0, 220.0];
    const fundamental =
      fundamentals[Math.floor(Math.random() * fundamentals.length)];

    // Dynamic bronze tone filter: bright strike transient warming down into deep echo
    const toneFilter = ctx.createBiquadFilter();
    toneFilter.type = "lowpass";
    toneFilter.Q.value = 0.85;
    toneFilter.frequency.setValueAtTime(3400, now);
    toneFilter.frequency.exponentialRampToValueAtTime(580, now + 3.2);

    const bellBus = ctx.createGain();
    bellBus.gain.setValueAtTime(1, now);
    // Gentle complete silence gate by 7.6s so it never drones
    bellBus.gain.setValueAtTime(1, now + 5.8);
    bellBus.gain.linearRampToValueAtTime(0.0001, now + 7.6);

    toneFilter.connect(bellBus);
    bellBus.connect(channelGains.bell);

    // Rich temple reverberation send (දෝංකාරය)
    const echoBoost = ctx.createGain();
    echoBoost.gain.value = 0.78;
    bellBus.connect(echoBoost);
    echoBoost.connect(spaceEchoSend);

    // 1. Physical wood/felt mallet strike impact on bronze plate/bell (මෘදු ගැටෙන ශබ්දය)
    const strikeLen = Math.floor(ctx.sampleRate * 0.045);
    const strikeBuf = ctx.createBuffer(1, strikeLen, ctx.sampleRate);
    const strikeData = strikeBuf.getChannelData(0);
    for (let i = 0; i < strikeLen; i++) {
      const env = Math.exp((-i / strikeLen) * 5.2);
      strikeData[i] = (Math.random() * 2 - 1) * env;
    }
    const strikeSrc = ctx.createBufferSource();
    strikeSrc.buffer = strikeBuf;
    const strikeBP = ctx.createBiquadFilter();
    strikeBP.type = "bandpass";
    strikeBP.frequency.value = fundamental * 5.8;
    strikeBP.Q.value = 2.4;
    const strikeGain = ctx.createGain();
    strikeGain.gain.value = 0.24;
    strikeSrc.connect(strikeBP);
    strikeBP.connect(strikeGain);
    strikeGain.connect(bellBus);
    strikeSrc.start(now);

    // 2. Hand-hammered bronze bell / metal plate inharmonic partials
    // Slight dual-partial detune on prime & tierce creates authentic swinging shimmer (පැදිලා දෝංකාරය)
    const partials = [
      { ratio: 0.5, amp: 0.17, decay: 6.9 }, // deep hum
      { ratio: 1.0, amp: 0.25, decay: 6.2 }, // prime strike
      { ratio: 1.0038, amp: 0.1, decay: 5.9 }, // natural acoustic beating shimmer
      { ratio: 1.189, amp: 0.14, decay: 4.4 }, // bronze minor-third tierce
      { ratio: 1.498, amp: 0.11, decay: 3.6 }, // fifth / quint
      { ratio: 2.008, amp: 0.13, decay: 2.9 }, // nominal octave
      { ratio: 2.756, amp: 0.075, decay: 1.75 }, // bright bronze shimmer
      { ratio: 3.82, amp: 0.045, decay: 1.05 }, // hammered metallic plate ring
      { ratio: 5.04, amp: 0.025, decay: 0.48 }, // crisp strike attack
    ];

    for (const p of partials) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(fundamental * p.ratio, now);

      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(p.amp, now + 0.009);
      g.gain.exponentialRampToValueAtTime(0.0001, now + p.decay);

      osc.connect(g);
      g.connect(toneFilter);

      osc.start(now);
      osc.stop(now + p.decay + 0.06);
    }
  }, []);

  // Delicate shrine wind chimes (සිහින් සීනු නාද)
  const triggerShrineChimes = useCallback((engine: AudioEngineNodes) => {
    if (!isPlayingRef.current || levelsRef.current.chimes <= 1) return;
    const { ctx, channelGains, spaceEchoSend } = engine;
    if (ctx.state !== "running") return;

    const pentatonic = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
    const count = 1 + (Math.random() > 0.45 ? 1 : 0);
    let t = ctx.currentTime + 0.02;

    for (let i = 0; i < count; i++) {
      const freq = pentatonic[Math.floor(Math.random() * pentatonic.length)];
      const osc = ctx.createOscillator();
      const harm = ctx.createOscillator();
      const harmG = ctx.createGain();
      const env = ctx.createGain();
      const panner = ctx.createStereoPanner();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, t);
      harm.type = "sine";
      harm.frequency.setValueAtTime(freq * 2.41, t);
      harmG.gain.value = 0.14;

      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(0.16, t + 0.015);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 3.6);

      panner.pan.setValueAtTime(Math.random() * 1.4 - 0.7, t);

      osc.connect(env);
      harm.connect(harmG);
      harmG.connect(env);
      env.connect(panner);
      panner.connect(channelGains.chimes);
      panner.connect(spaceEchoSend);

      osc.start(t);
      harm.start(t);
      osc.stop(t + 3.7);
      harm.stop(t + 3.7);

      t += 0.35 + Math.random() * 0.55;
    }
  }, []);

  const startSchedulers = useCallback(
    (engine: AudioEngineNodes) => {
      stopSchedulers();

      const scheduleBirds = () => {
        if (!isPlayingRef.current) return;
        triggerBirdCall(engine);
        birdTimerRef.current = window.setTimeout(
          scheduleBirds,
          2400 + Math.random() * 3600
        );
      };

      const scheduleDrops = () => {
        if (!isPlayingRef.current) return;
        triggerDrizzleDrop(engine);
        dropTimerRef.current = window.setTimeout(
          scheduleDrops,
          220 + Math.random() * 520
        );
      };

      const scheduleCrickets = () => {
        if (!isPlayingRef.current) return;
        triggerCricketChirp(engine);
        cricketTimerRef.current = window.setTimeout(
          scheduleCrickets,
          750 + Math.random() * 1250
        );
      };

      const scheduleBell = () => {
        if (!isPlayingRef.current) return;
        triggerTempleBell(engine);
        bellTimerRef.current = window.setTimeout(
          scheduleBell,
          14500 + Math.random() * 8500
        );
      };

      const scheduleChimes = () => {
        if (!isPlayingRef.current) return;
        triggerShrineChimes(engine);
        chimeTimerRef.current = window.setTimeout(
          scheduleChimes,
          4500 + Math.random() * 5500
        );
      };

      birdTimerRef.current = window.setTimeout(scheduleBirds, 450);
      dropTimerRef.current = window.setTimeout(scheduleDrops, 300);
      cricketTimerRef.current = window.setTimeout(scheduleCrickets, 400);
      bellTimerRef.current = window.setTimeout(scheduleBell, 900);
      chimeTimerRef.current = window.setTimeout(scheduleChimes, 700);
    },
    [
      stopSchedulers,
      triggerBirdCall,
      triggerCricketChirp,
      triggerDrizzleDrop,
      triggerShrineChimes,
      triggerTempleBell,
    ]
  );

  const ensureEngine = useCallback((): AudioEngineNodes => {
    if (engineRef.current) return engineRef.current;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    const ctx = new AudioCtx();

    const masterGain = ctx.createGain();
    masterGain.gain.value = 0;
    masterGain.connect(ctx.destination);

    // Spacious temple/forest echo network (දෝංකාරය)
    const spaceEchoSend = ctx.createGain();
    spaceEchoSend.gain.value = 0.42;
    const delayL = ctx.createDelay(1.5);
    delayL.delayTime.value = 0.34;
    const delayR = ctx.createDelay(1.5);
    delayR.delayTime.value = 0.49;
    const feedbackL = ctx.createGain();
    feedbackL.gain.value = 0.42;
    const feedbackR = ctx.createGain();
    feedbackR.gain.value = 0.38;
    const wetLP = ctx.createBiquadFilter();
    wetLP.type = "lowpass";
    wetLP.frequency.value = 1850;

    spaceEchoSend.connect(delayL);
    spaceEchoSend.connect(delayR);
    delayL.connect(feedbackL);
    feedbackL.connect(delayR);
    delayR.connect(feedbackR);
    feedbackR.connect(delayL);
    delayL.connect(wetLP);
    delayR.connect(wetLP);
    wetLP.connect(masterGain);

    const pinkBuffer = createNoiseBuffer(ctx, "pink", 9);
    const brownBuffer = createNoiseBuffer(ctx, "brown", 9);

    const activeSources: AudioScheduledSourceNode[] = [];

    const makeLoopSource = (buf: AudioBuffer): AudioBufferSourceNode => {
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      src.start();
      activeSources.push(src);
      return src;
    };

    const makeLFO = (
      freq: number,
      minVal: number,
      maxVal: number,
      target: AudioParam
    ) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const mid = (minVal + maxVal) / 2;
      const amp = (maxVal - minVal) / 2;
      target.value = mid;
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.value = amp;
      osc.connect(gain);
      gain.connect(target);
      osc.start();
      activeSources.push(osc);
    };

    const channelGains: Record<SoundChannelId, GainNode> = {
      breeze: ctx.createGain(),
      drizzle: ctx.createGain(),
      stream: ctx.createGain(),
      birds: ctx.createGain(),
      crickets: ctx.createGain(),
      bell: ctx.createGain(),
      chimes: ctx.createGain(),
    };

    for (const key of Object.keys(channelGains) as SoundChannelId[]) {
      channelGains[key].gain.value = levelToGain(key, levelsRef.current[key]);
      channelGains[key].connect(masterGain);
    }

    // 1. Gentle Breeze: warm calm forest wind
    {
      const windLowSrc = makeLoopSource(brownBuffer);
      const windLowFilter = ctx.createBiquadFilter();
      windLowFilter.type = "lowpass";
      windLowFilter.Q.value = 0.7;
      makeLFO(0.065, 160, 410, windLowFilter.frequency);
      const windLowGain = ctx.createGain();
      makeLFO(0.048, 0.36, 0.82, windLowGain.gain);
      windLowSrc.connect(windLowFilter);
      windLowFilter.connect(windLowGain);
      windLowGain.connect(channelGains.breeze);

      const leafSrc = makeLoopSource(pinkBuffer);
      const leafFilter = ctx.createBiquadFilter();
      leafFilter.type = "bandpass";
      leafFilter.Q.value = 1.2;
      makeLFO(0.095, 620, 1150, leafFilter.frequency);
      const leafGain = ctx.createGain();
      makeLFO(0.075, 0.05, 0.2, leafGain.gain);
      leafSrc.connect(leafFilter);
      leafFilter.connect(leafGain);
      leafGain.connect(channelGains.breeze);
    }

    // 2. Soft Drizzle: gentle light rain mist (warm-filtered, non-harsh)
    {
      const drizzleSrc = makeLoopSource(pinkBuffer);
      const hp = ctx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = 240;
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 1450;
      const subGain = ctx.createGain();
      makeLFO(0.055, 0.75, 0.96, subGain.gain);
      drizzleSrc.connect(hp);
      hp.connect(lp);
      lp.connect(subGain);
      subGain.connect(channelGains.drizzle);
    }

    // 3. Calm Brook: soft water murmur, never loud
    {
      const streamBodySrc = makeLoopSource(brownBuffer);
      const bodyFilter = ctx.createBiquadFilter();
      bodyFilter.type = "bandpass";
      bodyFilter.Q.value = 0.85;
      makeLFO(0.16, 240, 390, bodyFilter.frequency);
      streamBodySrc.connect(bodyFilter);
      bodyFilter.connect(channelGains.stream);

      const rippleSrc = makeLoopSource(pinkBuffer);
      const rippleFilter = ctx.createBiquadFilter();
      rippleFilter.type = "bandpass";
      rippleFilter.Q.value = 1.8;
      makeLFO(0.28, 750, 1250, rippleFilter.frequency);
      const rippleGain = ctx.createGain();
      makeLFO(0.38, 0.08, 0.22, rippleGain.gain);
      rippleSrc.connect(rippleFilter);
      rippleFilter.connect(rippleGain);
      rippleGain.connect(channelGains.stream);
    }

    // 4. Night crickets soft warm air bed (paired with scheduled chirps)
    {
      const nightBed = makeLoopSource(pinkBuffer);
      const nightFilter = ctx.createBiquadFilter();
      nightFilter.type = "bandpass";
      nightFilter.frequency.value = 3650;
      nightFilter.Q.value = 4.2;
      const bedGain = ctx.createGain();
      bedGain.gain.value = 0.03;
      nightBed.connect(nightFilter);
      nightFilter.connect(bedGain);
      bedGain.connect(channelGains.crickets);
    }

    const engine: AudioEngineNodes = {
      ctx,
      masterGain,
      channelGains,
      spaceEchoSend,
      stopAllNodes: () => {
        for (const s of activeSources) {
          try {
            s.stop();
          } catch {
            // ignore
          }
        }
        ctx.close().catch(() => {});
      },
    };

    engineRef.current = engine;
    return engine;
  }, []);

  // Gentle organic drift when enabled
  useEffect(() => {
    if (!isPlaying || !isAnimated) {
      if (driftTimerRef.current !== null) {
        window.clearInterval(driftTimerRef.current);
        driftTimerRef.current = null;
      }
      return;
    }

    driftTimerRef.current = window.setInterval(() => {
      const engine = engineRef.current;
      if (!engine || engine.ctx.state !== "running") return;
      driftPhaseRef.current += 0.15;
      const t = driftPhaseRef.current;
      SOUND_CHANNELS.forEach((ch, idx) => {
        const base = levelsRef.current[ch.id];
        if (base <= 0) return;
        const offset = Math.sin(t * (0.42 + idx * 0.11) + idx * 1.3) * 10;
        const effective = Math.max(0, Math.min(100, base + offset));
        engine.channelGains[ch.id].gain.setTargetAtTime(
          levelToGain(ch.id, effective),
          engine.ctx.currentTime,
          0.35
        );
      });
    }, 650);

    return () => {
      if (driftTimerRef.current !== null) {
        window.clearInterval(driftTimerRef.current);
        driftTimerRef.current = null;
      }
    };
  }, [isPlaying, isAnimated]);

  const startPlayback = useCallback(
    (targetLevels?: SoundLevels) => {
      const engine = ensureEngine();
      if (engine.ctx.state === "suspended") {
        engine.ctx.resume().catch(() => {});
      }
      const lvls = targetLevels ?? levelsRef.current;
      for (const key of Object.keys(engine.channelGains) as SoundChannelId[]) {
        engine.channelGains[key].gain.setTargetAtTime(
          levelToGain(key, lvls[key]),
          engine.ctx.currentTime,
          0.06
        );
      }
      engine.masterGain.gain.setTargetAtTime(
        masterVolRef.current / 100,
        engine.ctx.currentTime,
        0.18
      );
      isPlayingRef.current = true;
      setIsPlaying(true);
      startSchedulers(engine);
    },
    [ensureEngine, startSchedulers]
  );

  const pausePlayback = useCallback(() => {
    stopSchedulers();
    isPlayingRef.current = false;
    setIsPlaying(false);
    const engine = engineRef.current;
    if (engine) {
      engine.masterGain.gain.setTargetAtTime(0, engine.ctx.currentTime, 0.14);
    }
  }, [stopSchedulers]);

  const togglePlay = useCallback(() => {
    if (isPlayingRef.current) {
      pausePlayback();
    } else {
      const anyActive = Object.values(levelsRef.current).some((v) => v > 0);
      if (!anyActive) {
        setLevels(DEFAULT_LEVELS);
        levelsRef.current = DEFAULT_LEVELS;
        setActivePresetId("forest");
        startPlayback(DEFAULT_LEVELS);
      } else {
        startPlayback();
      }
    }
  }, [pausePlayback, startPlayback]);

  const toggleAnimated = useCallback(() => {
    setIsAnimated((prev) => !prev);
  }, []);

  const setMasterVolume = useCallback((vol: number) => {
    const clamped = Math.max(0, Math.min(100, Math.round(vol)));
    setMasterVolumeState(clamped);
    masterVolRef.current = clamped;
    const engine = engineRef.current;
    if (engine && isPlayingRef.current) {
      engine.masterGain.gain.setTargetAtTime(
        clamped / 100,
        engine.ctx.currentTime,
        0.05
      );
    }
  }, []);

  const setChannelLevel = useCallback(
    (channel: SoundChannelId, val: number) => {
      const clamped = Math.max(0, Math.min(100, Math.round(val)));
      const prevVal = levelsRef.current[channel];
      const next: SoundLevels = { ...levelsRef.current, [channel]: clamped };
      levelsRef.current = next;
      setLevels(next);
      setActivePresetId(null);

      if (clamped > 0 && !isPlayingRef.current) {
        startPlayback(next);
        return;
      }

      const engine = engineRef.current;
      if (engine && isPlayingRef.current) {
        engine.channelGains[channel].gain.setTargetAtTime(
          levelToGain(channel, clamped),
          engine.ctx.currentTime,
          0.06
        );
        // Immediate soft chime preview when user turns on bell, chimes, or birds from 0
        if (prevVal === 0 && clamped > 0) {
          if (channel === "bell") triggerTempleBell(engine);
          if (channel === "chimes") triggerShrineChimes(engine);
          if (channel === "birds") triggerBirdCall(engine);
        }
      }
    },
    [startPlayback, triggerBirdCall, triggerShrineChimes, triggerTempleBell]
  );

  const applyPreset = useCallback(
    (presetId: string) => {
      const preset = SOUNDSCAPE_PRESETS.find((p) => p.id === presetId);
      if (!preset) return;
      const next: SoundLevels = { ...preset.levels };
      levelsRef.current = next;
      setLevels(next);
      setActivePresetId(preset.id);
      startPlayback(next);
    },
    [startPlayback]
  );

  const zeroAll = useCallback(() => {
    const empty: SoundLevels = {
      breeze: 0,
      drizzle: 0,
      stream: 0,
      birds: 0,
      crickets: 0,
      bell: 0,
      chimes: 0,
    };
    levelsRef.current = empty;
    setLevels(empty);
    setActivePresetId(null);
    pausePlayback();
  }, [pausePlayback]);

  useEffect(() => {
    return () => {
      stopSchedulers();
      if (driftTimerRef.current !== null) {
        window.clearInterval(driftTimerRef.current);
      }
      if (engineRef.current) {
        engineRef.current.stopAllNodes();
        engineRef.current = null;
      }
    };
  }, [stopSchedulers]);

  const hasActiveSound =
    isPlaying && Object.values(levels).some((v) => v > 0);

  return {
    isPlaying,
    isAnimated,
    masterVolume,
    levels,
    activePresetId,
    hasActiveSound,
    togglePlay,
    toggleAnimated,
    setMasterVolume,
    setChannelLevel,
    applyPreset,
    zeroAll,
  };
}
