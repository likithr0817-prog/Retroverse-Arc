import { useEffect, useRef, useState } from 'react';

class SynthwaveEngine {
  private ctx: AudioContext | null = null;
  private masterVolume: GainNode | null = null;
  private musicVolume: GainNode | null = null;
  private sfxVolume: GainNode | null = null;
  private schedulerTimer: number | null = null;
  private isMusicRunning = false;
  
  // Music state
  private tempo = 110;
  private nextNoteTime = 0.0;
  private beatIndex = 0;
  private chords = [
    [57, 60, 64], // Am (A3, C4, E4)
    [53, 57, 60], // F (F3, A3, C4)
    [55, 59, 62], // G (G3, B3, D4)
    [52, 55, 59]  // Em (E3, G3, B3)
  ];
  private currentChordIndex = 0;

  constructor() {
    // AudioContext will be created on user interaction
  }

  private initCtx() {
    if (this.ctx) return;
    
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;

    this.ctx = new AudioContextClass();
    
    // Create volumes
    this.masterVolume = this.ctx.createGain();
    this.musicVolume = this.ctx.createGain();
    this.sfxVolume = this.ctx.createGain();

    this.masterVolume.gain.setValueAtTime(0.3, this.ctx.currentTime); // Low default volume
    this.musicVolume.gain.setValueAtTime(0.5, this.ctx.currentTime);
    this.sfxVolume.gain.setValueAtTime(0.8, this.ctx.currentTime);

    // Connections
    this.musicVolume.connect(this.masterVolume);
    this.sfxVolume.connect(this.masterVolume);
    this.masterVolume.connect(this.ctx.destination);
  }

  setMasterVolume(val: number) {
    this.initCtx();
    if (this.masterVolume && this.ctx) {
      this.masterVolume.gain.setValueAtTime(val, this.ctx.currentTime);
    }
  }

  setMusicVolume(val: number) {
    this.initCtx();
    if (this.musicVolume && this.ctx) {
      this.musicVolume.gain.setValueAtTime(val, this.ctx.currentTime);
    }
  }

  setSfxVolume(val: number) {
    this.initCtx();
    if (this.sfxVolume && this.ctx) {
      this.sfxVolume.gain.setValueAtTime(val, this.ctx.currentTime);
    }
  }

  // Play Sound Effects
  playSelect() {
    this.initCtx();
    if (!this.ctx || !this.sfxVolume) return;
    if (this.ctx.state === 'suspended') this.ctx.resume();

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(150, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(800, this.ctx.currentTime + 0.08);

    gain.gain.setValueAtTime(0.3, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.08);

    osc.connect(gain);
    gain.connect(this.sfxVolume);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.08);
  }

  playLaser() {
    this.initCtx();
    if (!this.ctx || !this.sfxVolume) return;
    if (this.ctx.state === 'suspended') this.ctx.resume();

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(880, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(110, this.ctx.currentTime + 0.15);

    gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.15);

    osc.connect(gain);
    gain.connect(this.sfxVolume);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.15);
  }

  playExplosion() {
    this.initCtx();
    if (!this.ctx || !this.sfxVolume) return;
    if (this.ctx.state === 'suspended') this.ctx.resume();

    // Noise buffer generator
    const bufferSize = this.ctx.sampleRate * 0.35; // 0.35 seconds
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noiseNode = this.ctx.createBufferSource();
    noiseNode.buffer = buffer;

    // Filter
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(400, this.ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(10, this.ctx.currentTime + 0.35);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.4, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.35);

    noiseNode.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxVolume);

    noiseNode.start();
    noiseNode.stop(this.ctx.currentTime + 0.35);
  }

  playPowerup() {
    this.initCtx();
    if (!this.ctx || !this.sfxVolume) return;
    if (this.ctx.state === 'suspended') this.ctx.resume();

    const t = this.ctx.currentTime;
    const playTone = (freq: number, delay: number, dur: number) => {
      if (!this.ctx || !this.sfxVolume) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t + delay);

      gain.gain.setValueAtTime(0.15, t + delay);
      gain.gain.exponentialRampToValueAtTime(0.01, t + delay + dur);

      osc.connect(gain);
      gain.connect(this.sfxVolume);

      osc.start(t + delay);
      osc.stop(t + delay + dur);
    };

    // Play retro major arpeggio
    playTone(261.63, 0.0, 0.1); // C4
    playTone(329.63, 0.05, 0.1); // E4
    playTone(392.00, 0.1, 0.1); // G4
    playTone(523.25, 0.15, 0.25); // C5
  }

  playHurt() {
    this.initCtx();
    if (!this.ctx || !this.sfxVolume) return;
    if (this.ctx.state === 'suspended') this.ctx.resume();

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'square';
    osc.frequency.setValueAtTime(220, this.ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(70, this.ctx.currentTime + 0.2);

    gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.2);

    osc.connect(gain);
    gain.connect(this.sfxVolume);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.2);
  }

  // Play continuous synthwave track background
  startMusic() {
    this.initCtx();
    if (!this.ctx || this.isMusicRunning) return;
    
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    
    this.isMusicRunning = true;
    this.nextNoteTime = this.ctx.currentTime;
    this.beatIndex = 0;
    
    const scheduler = () => {
      if (!this.ctx) return;
      while (this.nextNoteTime < this.ctx.currentTime + 0.1) {
        this.scheduleBeat(this.beatIndex, this.nextNoteTime);
        this.advanceBeat();
      }
      this.schedulerTimer = window.setTimeout(scheduler, 25);
    };
    
    scheduler();
  }

  stopMusic() {
    if (this.schedulerTimer) {
      clearTimeout(this.schedulerTimer);
      this.schedulerTimer = null;
    }
    this.isMusicRunning = false;
  }

  getMusicRunning() {
    return this.isMusicRunning;
  }

  private advanceBeat() {
    const secondsPerBeat = 60.0 / this.tempo / 4; // 16th notes
    this.nextNoteTime += secondsPerBeat;
    
    this.beatIndex = (this.beatIndex + 1) % 16;
    if (this.beatIndex === 0) {
      this.currentChordIndex = (this.currentChordIndex + 1) % this.chords.length;
    }
  }

  private mtof(note: number) {
    return 440 * Math.pow(2, (note - 69) / 12);
  }

  private scheduleBeat(step: number, time: number) {
    if (!this.ctx || !this.musicVolume) return;

    // 1. Synthesize Bassline (Classic 80s synth wave pluck)
    // Plays notes on steps 0, 2, 4, 6, 8, 10, 12, 14
    if (step % 2 === 0) {
      const rootMidi = this.chords[this.currentChordIndex][0] - 24; // Two octaves down
      let midiNote = rootMidi;
      
      // Add slight bass variation
      if (step === 6) midiNote += 7;
      if (step === 14) midiNote += 5;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(this.mtof(midiNote), time);
      
      // Filter sweep
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(300, time);
      filter.frequency.exponentialRampToValueAtTime(100, time + 0.15);
      
      gain.gain.setValueAtTime(0.2, time);
      gain.gain.exponentialRampToValueAtTime(0.01, time + 0.2);
      
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.musicVolume);
      
      osc.start(time);
      osc.stop(time + 0.25);
    }

    // 2. Synth Arpeggio Pad (Ambient chord stabs on beat boundaries)
    if (step === 0 || step === 8) {
      const chord = this.chords[this.currentChordIndex];
      chord.forEach((midi, i) => {
        if (!this.ctx || !this.musicVolume) return;
        
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(this.mtof(midi), time);
        
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(800 + i * 150, time);
        
        gain.gain.setValueAtTime(0.08, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.8);
        
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.musicVolume);
        
        osc.start(time);
        osc.stop(time + 1.0);
      });
    }

    // 3. Cyber Hi-Hat / Noise Snare
    if (step % 4 === 2) {
      // Snare on 2 and 4 (steps 4 and 12 in 16th note counting)
      const bufferSize = this.ctx.sampleRate * 0.08;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;
      
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1200, time);
      
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.05, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.08);
      
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.musicVolume);
      
      noise.start(time);
      noise.stop(time + 0.1);
    }
  }
}

// Global engine instance
let synthEngine: SynthwaveEngine | null = null;
if (typeof window !== 'undefined') {
  synthEngine = new SynthwaveEngine();
}

export function useSound() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(30);

  useEffect(() => {
    if (synthEngine) {
      setIsPlaying(synthEngine.getMusicRunning());
    }
  }, []);

  const toggleMusic = () => {
    if (!synthEngine) return;
    if (synthEngine.getMusicRunning()) {
      synthEngine.stopMusic();
      setIsPlaying(false);
    } else {
      synthEngine.startMusic();
      setIsPlaying(true);
    }
  };

  const playSelect = () => synthEngine?.playSelect();
  const playLaser = () => synthEngine?.playLaser();
  const playExplosion = () => synthEngine?.playExplosion();
  const playPowerup = () => synthEngine?.playPowerup();
  const playHurt = () => synthEngine?.playHurt();

  const changeVolume = (val: number) => {
    setVolume(val);
    synthEngine?.setMasterVolume(val / 100);
  };

  return {
    isPlaying,
    volume,
    toggleMusic,
    playSelect,
    playLaser,
    playExplosion,
    playPowerup,
    playHurt,
    changeVolume
  };
}
