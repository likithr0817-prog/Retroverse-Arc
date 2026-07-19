'use client';

import React from 'react';
import EmulatorView from '@/components/EmulatorView';

export default function EmulatorPage() {
  return (
    <div className="flex flex-col gap-8 pb-16">
      
      {/* Header */}
      <div className="flex flex-col gap-2">
        <h2 className="text-2xl md:text-3xl font-extrabold uppercase tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-neon-blue to-neon-pink">
          SYSTEM INJECTOR
        </h2>
        <p className="text-xs text-zinc-500 font-mono">LOAD EXTERNAL ROM DATA SCHEMATICS AND COMMENCE PLAYBACK</p>
      </div>

      {/* Main view */}
      <section>
        <EmulatorView />
      </section>

    </div>
  );
}
