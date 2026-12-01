'use client';

import React, { useEffect, useState } from 'react';
import { Image as ImageIcon, Sparkles, X } from 'lucide-react';

export interface BackgroundPreset {
  id: string;
  label: string;
  description: string;
  url: string | null;
  overlayClass: string;
}

const BACKGROUND_PRESETS: BackgroundPreset[] = [
  {
    id: 'cloves',
    label: 'Cengkeh Nusantara',
    description: 'Foto makro cengkeh kering (Pexels)',
    url: 'https://images.pexels.com/photos/6087276/pexels-photo-6087276.jpeg?auto=compress&cs=tinysrgb&w=1920',
    overlayClass: 'bg-gradient-to-br from-slate-50/88 via-amber-50/78 to-slate-100/90',
  },
  {
    id: 'factory',
    label: 'Pabrik & Mesin Industri',
    description: 'Fasilitas mesin produksi modern (Pexels)',
    url: 'https://images.pexels.com/photos/6068955/pexels-photo-6068955.jpeg?auto=compress&cs=tinysrgb&w=1920',
    overlayClass: 'bg-gradient-to-br from-slate-50/88 via-blue-50/80 to-slate-100/90',
  },
  {
    id: 'abstract-blue',
    label: 'Abstrak Biru Eksekutif',
    description: 'Tekstur marmer biru modern (Pexels)',
    url: 'https://images.pexels.com/photos/15457432/pexels-photo-15457432.jpeg?auto=compress&cs=tinysrgb&w=1920',
    overlayClass: 'bg-gradient-to-br from-slate-50/86 via-indigo-50/80 to-slate-100/88',
  },
  {
    id: 'wave-pattern',
    label: 'Gelombang Teknologi',
    description: 'Pola gelombang biru halus (Pexels)',
    url: 'https://images.pexels.com/photos/11939745/pexels-photo-11939745.jpeg?auto=compress&cs=tinysrgb&w=1920',
    overlayClass: 'bg-gradient-to-br from-slate-50/88 via-cyan-50/80 to-slate-100/90',
  },
  {
    id: 'minimal',
    label: 'Minimalis Bersih',
    description: 'Latar polos tanpa gambar',
    url: null,
    overlayClass: 'bg-slate-50',
  },
];

export default function InteractiveBackground() {
  const [selectedId, setSelectedId] = useState<string>('cloves');
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [parallaxEnabled, setParallaxEnabled] = useState(true);
  const [mouseOffset, setMouseOffset] = useState({ x: 0, y: 0 });
  const [spotlightPos, setSpotlightPos] = useState({ x: 50, y: 30 });

  useEffect(() => {
    try {
      const savedId = localStorage.getItem('cloveerp_bg_preset');
      if (savedId && BACKGROUND_PRESETS.some((p) => p.id === savedId)) {
        setSelectedId(savedId);
      }
      const savedParallax = localStorage.getItem('cloveerp_bg_parallax');
      if (savedParallax !== null) {
        setParallaxEnabled(savedParallax === 'true');
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    if (!parallaxEnabled) {
      setMouseOffset({ x: 0, y: 0 });
      return;
    }

    const handleMouseMove = (e: MouseEvent) => {
      const normX = (e.clientX / window.innerWidth - 0.5) * 2; // -1 to 1
      const normY = (e.clientY / window.innerHeight - 0.5) * 2; // -1 to 1
      setMouseOffset({ x: -normX * 16, y: -normY * 12 });
      setSpotlightPos({
        x: (e.clientX / window.innerWidth) * 100,
        y: (e.clientY / window.innerHeight) * 100,
      });
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [parallaxEnabled]);

  const activePreset =
    BACKGROUND_PRESETS.find((p) => p.id === selectedId) || BACKGROUND_PRESETS[0];

  const handleSelectPreset = (id: string) => {
    setSelectedId(id);
    try {
      localStorage.setItem('cloveerp_bg_preset', id);
    } catch {
      // ignore
    }
  };

  const handleToggleParallax = () => {
    const next = !parallaxEnabled;
    setParallaxEnabled(next);
    try {
      localStorage.setItem('cloveerp_bg_parallax', String(next));
    } catch {
      // ignore
    }
  };

  return (
    <>
      {/* Fixed Interactive Pexels Background Layer */}
      <div
        aria-hidden="true"
        className="fixed inset-0 -z-10 overflow-hidden pointer-events-none print:hidden"
      >
        {activePreset.url && (
          <div
            className="absolute -inset-6 bg-cover bg-center transition-transform duration-300 ease-out"
            style={{
              backgroundImage: `url("${activePreset.url}")`,
              transform: `translate3d(${mouseOffset.x}px, ${mouseOffset.y}px, 0) scale(1.06)`,
            }}
          />
        )}

        {/* Frosted readability overlay */}
        <div className={`absolute inset-0 backdrop-blur-[2px] transition-colors duration-500 ${activePreset.overlayClass}`} />

        {/* Interactive Cursor Ambient Glow */}
        {parallaxEnabled && (
          <div
            className="absolute inset-0 transition-opacity duration-500"
            style={{
              background: `radial-gradient(650px circle at ${spotlightPos.x}% ${spotlightPos.y}%, rgba(16, 185, 129, 0.10), rgba(59, 130, 246, 0.06) 45%, transparent 75%)`,
            }}
          />
        )}
      </div>

      {/* Floating Background Theme Switcher */}
      <div className="fixed bottom-4 right-4 z-40 print:hidden">
        {isPickerOpen && (
          <div className="mb-2.5 w-72 bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-slate-200 p-4 space-y-3 animate-fade-in">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <div className="flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-emerald-600" />
                <span className="text-xs font-bold text-slate-900">Tema Latar Interaktif (Pexels)</span>
              </div>
              <button
                onClick={() => setIsPickerOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="space-y-1.5">
              {BACKGROUND_PRESETS.map((preset) => {
                const isActive = preset.id === selectedId;
                return (
                  <button
                    key={preset.id}
                    onClick={() => handleSelectPreset(preset.id)}
                    className={`w-full flex items-center gap-2.5 p-2 rounded-xl text-left transition border ${
                      isActive
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                        : 'bg-slate-50/70 border-transparent hover:bg-slate-100 text-slate-700'
                    }`}
                  >
                    <div
                      className="w-9 h-9 rounded-lg shrink-0 bg-slate-200 bg-cover bg-center border border-slate-300/60"
                      style={
                        preset.url
                          ? { backgroundImage: `url("${preset.url.replace('w=1920', 'w=200')}")` }
                          : undefined
                      }
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold truncate">{preset.label}</div>
                      <div className="text-[10px] text-slate-500 truncate">{preset.description}</div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
              <span className="text-slate-600 font-medium">Efek Parallax &amp; Sorot Kursor</span>
              <button
                onClick={handleToggleParallax}
                className={`px-2.5 py-1 rounded-lg font-bold transition ${
                  parallaxEnabled
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-200 text-slate-600'
                }`}
              >
                {parallaxEnabled ? 'Aktif' : 'Nonaktif'}
              </button>
            </div>
          </div>
        )}

        <button
          onClick={() => setIsPickerOpen((prev) => !prev)}
          title="Ganti Latar Belakang Interaktif"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-slate-900/90 hover:bg-slate-800 text-white text-xs font-semibold shadow-lg backdrop-blur-md border border-white/15 transition active:scale-95"
        >
          <ImageIcon className="h-3.5 w-3.5 text-emerald-400" />
          <span className="hidden sm:inline">Latar: {activePreset.label}</span>
        </button>
      </div>
    </>
  );
}
