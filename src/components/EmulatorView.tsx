'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useGameStore } from '@/store/useGameStore';
import { useSound } from '@/hooks/useSound';
import { Upload, Trash2, Play, Info, HelpCircle } from 'lucide-react';

export default function EmulatorView() {
  const [selectedRom, setSelectedRom] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { playSelect, playHurt } = useSound();
  
  const uploadRomStore = useGameStore((state) => state.uploadRom);
  const uploadedRoms = useGameStore((state) => state.uploadedRoms);
  const deleteRom = useGameStore((state) => state.deleteRom);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Auto detect console by file extension
  const detectConsole = (filename: string) => {
    const ext = filename.split('.').pop()?.toLowerCase();
    switch (ext) {
      case 'nes': return 'nes';
      case 'smc':
      case 'sfc': return 'snes';
      case 'gb': return 'gb';
      case 'gbc': return 'gbc';
      case 'gba': return 'gba';
      case 'n64':
      case 'z64': return 'n64';
      case 'nds': return 'nds';
      case 'md':
      case 'gen':
      case 'smd': return 'segaMegaDrive';
      case 'sms': return 'segaMasterSystem';
      case 'bin':
      case 'img':
      case 'cue': return 'playstation';
      case 'zip': return 'mame';
      default: return 'unknown';
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    playSelect();
    const consoleType = detectConsole(file.name);
    
    if (consoleType === 'unknown') {
      alert('UNKNOWN CONSOLE CODE. PLEASE UPLOAD A STANDARD RETRO ROM FILE (.nes, .gba, .sfc, etc.)');
      return;
    }

    const fileSizeStr = (file.size / (1024 * 1024)).toFixed(2) + ' MB';
    
    // Read as Base64/DataURL to store locally in Zustand (which is persisted to LocalStorage!)
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      uploadRomStore(file.name, consoleType, fileSizeStr, dataUrl);
    };
    reader.readAsDataURL(file);
  };

  const startEmulator = (rom: any) => {
    playSelect();
    setSelectedRom(rom);
    setIsLoading(true);
  };

  useEffect(() => {
    if (!selectedRom) return;

    // Load EmulatorJS scripts dynamically inside the target container
    const container = containerRef.current;
    if (!container) return;

    // Clear existing
    container.innerHTML = `<div id="ejs-game-frame" style="width:100%; height:450px;"></div>`;

    // Configure EmulatorJS
    (window as any).EJS_player = '#ejs-game-frame';
    (window as any).EJS_gameUrl = selectedRom.dataUrl;
    (window as any).EJS_core = selectedRom.console;
    
    // EmulatorJS paths - stable CDN hosted version
    (window as any).EJS_pathtodata = 'https://cdn.emulatorjs.org/stable/data/';
    (window as any).EJS_startOnLoaded = true;

    // Load the loader script
    const script = document.createElement('script');
    script.src = 'https://cdn.emulatorjs.org/stable/data/loader.js';
    script.async = true;
    script.onload = () => {
      setIsLoading(false);
    };
    script.onerror = () => {
      playHurt();
      alert('FAILED TO LOAD RETRO SYSTEM EMULATOR CORES FROM CDN.');
      setIsLoading(false);
    };
    document.body.appendChild(script);

    return () => {
      // Cleanup window configs
      delete (window as any).EJS_player;
      delete (window as any).EJS_gameUrl;
      delete (window as any).EJS_core;
      delete (window as any).EJS_pathtodata;
      delete (window as any).EJS_startOnLoaded;
      script.remove();
    };
  }, [selectedRom, playHurt]);

  return (
    <div className="flex flex-col gap-6 w-full max-w-4xl mx-auto">
      {/* Play Stage */}
      {selectedRom ? (
        <div className="flex flex-col gap-4">
          <div className="flex justify-between items-center bg-zinc-950 p-4 border border-neon-blue rounded-xl">
            <div>
              <h3 className="font-bold text-white uppercase tracking-wider">{selectedRom.name}</h3>
              <p className="text-xs text-neon-blue font-mono uppercase">{selectedRom.console} DECK ACTIVE</p>
            </div>
            <button
              onClick={() => {
                playSelect();
                setSelectedRom(null);
              }}
              className="px-4 py-1.5 rounded-full border border-neon-pink text-neon-pink text-xs uppercase hover:bg-neon-pink/10 transition-all font-mono"
            >
              UNLOAD SYSTEM
            </button>
          </div>

          <div className="relative border-2 border-neon-blue rounded-2xl overflow-hidden bg-black aspect-video flex items-center justify-center min-h-[450px]">
            {isLoading && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-zinc-950/80 z-10 font-mono">
                <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-neon-blue mb-4" />
                <p className="text-neon-blue text-xs uppercase tracking-wider animate-pulse">DOWNLOADING RETRO SYSTEM CORE...</p>
              </div>
            )}
            <div ref={containerRef} className="w-full h-full" />
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Upload panel */}
          <div className="md:col-span-2 flex flex-col gap-4 glass-panel p-6 rounded-2xl border border-neon-pink">
            <h3 className="text-lg font-bold text-neon-pink tracking-wider uppercase">ROM DATA INJECTOR</h3>
            <p className="text-xs text-zinc-400">
              Inject your legally owned classic retro games (NES, SNES, GBA, Genesis, etc.) directly into the sandbox player. No files are uploaded to any server; all emulation runs fully sandboxed inside your local browser storage.
            </p>

            <label className="flex flex-col items-center justify-center border-2 border-dashed border-zinc-800 hover:border-neon-pink rounded-xl p-8 cursor-pointer transition-all hover:bg-white/5">
              <Upload className="w-8 h-8 text-neon-pink mb-2" />
              <span className="text-sm font-semibold text-white">SELECT RETRO GAME ROM</span>
              <span className="text-xs text-zinc-500 mt-1">supports .nes, .smc, .sfc, .gb, .gba, .md, .zip</span>
              <input
                type="file"
                accept=".nes,.smc,.sfc,.gb,.gbc,.gba,.nds,.n64,.z64,.md,.gen,.bin,.zip"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>

            <div className="flex gap-2 items-center bg-white/5 p-3 rounded-lg border border-white/5 text-xs text-zinc-400">
              <Info className="w-4 h-4 text-neon-pink shrink-0" />
              <span>Recommended emulator: Drag `.nes` or `.gba` files for instant boot speed. Larger PS1 or DS files may take longer to download core files.</span>
            </div>
          </div>

          {/* Quick List panel */}
          <div className="flex flex-col gap-4 glass-panel p-6 rounded-2xl border border-neon-blue">
            <h3 className="text-sm font-bold text-neon-blue tracking-wider uppercase font-mono">YOUR DECRYPTED ROMS</h3>
            
            <div className="flex-1 overflow-y-auto max-h-[220px] pr-2 space-y-2">
              {uploadedRoms.length === 0 ? (
                <div className="text-center py-10 text-zinc-600 font-mono text-xs uppercase">
                  NO ROMS DETECTED
                </div>
              ) : (
                uploadedRoms.map((rom) => (
                  <div key={rom.id} className="flex justify-between items-center bg-zinc-950 p-2.5 rounded border border-white/5 hover:border-neon-blue transition-all">
                    <div className="truncate pr-2">
                      <p className="text-xs text-white truncate font-medium">{rom.name}</p>
                      <p className="text-[10px] text-zinc-500 uppercase font-mono">{rom.console} • {rom.fileSize}</p>
                    </div>
                    <div className="flex gap-1.5 shrink-0">
                      <button
                        onClick={() => startEmulator(rom)}
                        className="p-1.5 rounded bg-neon-blue/10 text-neon-blue hover:bg-neon-blue hover:text-black transition-all"
                        title="Boot Emulator"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                      </button>
                      <button
                        onClick={() => {
                          playSelect();
                          deleteRom(rom.id);
                        }}
                        className="p-1.5 rounded bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white transition-all"
                        title="Delete ROM"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
