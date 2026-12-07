import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import TraceabilityJourney from './components/TraceabilityJourney';
import Features from './components/Features';
import BatchLookup from './components/BatchLookup';
import Stats from './components/Stats';
import Footer from './components/Footer';
import DataHubModal from './components/DataHubModal';
import InternalArchitecture3D from './components/InternalArchitecture3D';

export default function App() {
  const [lang, setLang] = useState('hi'); // Default Hindi for Indian farmers
  const [mode, setMode] = useState(() => {
    if (typeof window !== 'undefined') {
      const p = window.location.pathname.toLowerCase();
      const qs = new URLSearchParams(window.location.search);
      if (p.includes('architecture') || qs.get('mode') === 'architecture') {
        return 'architecture';
      }
    }
    return 'farmer';
  });
  const [dataHubOpen, setDataHubOpen] = useState(false);
  const [activeBatchId, setActiveBatchId] = useState('BATCH-UREA-2026-9041');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [mode]);

  const scrollToSection = (id) => {
    if (mode !== 'farmer') {
      setMode('farmer');
      setTimeout(() => {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 150);
      return;
    }
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="relative min-h-screen bg-[#0B0B0C] text-[#F5F5F5] overflow-x-hidden selection:bg-[#10B981]/30 selection:text-white">
      {/* Subtle Grain Overlay */}
      <div className="film-grain" aria-hidden="true" />

      {/* Simplified Farmer Navbar with 3D Architecture Mode & Bilingual Switcher */}
      <Navbar
        lang={lang}
        setLang={setLang}
        mode={mode}
        setMode={setMode}
        onOpenDataHub={() => setDataHubOpen(true)}
        onScanClick={() => scrollToSection('lookup-section')}
      />

      {/* Main Content */}
      <main className="relative z-10">
        {mode === 'architecture' ? (
          <InternalArchitecture3D
            lang={lang}
            onBackToFarmer={() => setMode('farmer')}
          />
        ) : (
          <>
            {/* Section 1: Farmer Hero with Realistic 3D Fertilizer Sack */}
            <Hero
              lang={lang}
              activeBatchId={activeBatchId}
              onScanClick={() => scrollToSection('lookup-section')}
              onEnterNumberClick={() => scrollToSection('lookup-section')}
            />

            {/* Quick Banner to Explore 3D Internal Blockchain Architecture Mode */}
            <section className="px-4 sm:px-8 max-w-6xl mx-auto mb-4">
              <div className="glass-panel p-4 sm:p-5 rounded-3xl border border-[#38BDF8]/30 bg-gradient-to-r from-[#0f172a]/80 via-[#0B0B0C] to-[#1e1b4b]/60 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3 text-center sm:text-left">
                  <div className="w-10 h-10 rounded-2xl bg-[#38BDF8]/20 text-[#38BDF8] flex items-center justify-center text-lg border border-[#38BDF8]/40 shrink-0">
                    ⛓️
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-sm sm:text-base text-white">
                      {lang === 'hi'
                        ? 'क्या आप देखना चाहते हैं कि अंदरूनी ब्लॉकचेन (Orderer, Peer, MSP, Block) कैसे काम करता है?'
                        : 'Want to see how the internal Blockchain (Orderer, Peer, MSP, Block) works?'}
                    </h3>
                    <p className="text-xs text-[#A1A1AA]">
                      {lang === 'hi'
                        ? 'हाइपरलेजर फैब्रिक कंसोर्टियम के सभी नोड्स और ब्लॉक संरचना का लाइव 3D डेमो देखें।'
                        : 'Launch the live 3D Hyperledger Fabric Architecture Mode with animated Orderers, Peers & Block anatomy.'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setMode('architecture')}
                  className="px-5 py-2.5 rounded-full bg-[#38BDF8] text-[#0B0B0C] font-bold text-xs hover:opacity-90 transition-all shrink-0 shadow-lg"
                >
                  {lang === 'hi' ? '⛓️ 3D आंतरिक संरचना खोलें →' : '⛓️ Open 3D Architecture Mode →'}
                </button>
              </div>
            </section>

            {/* Section 2: Instant Batch Verification Terminal */}
            <BatchLookup
              lang={lang}
              onSelectBatch={(id) => setActiveBatchId(id)}
              onOpenDataHub={() => setDataHubOpen(true)}
            />

            {/* Section 3: Simple Journey from Factory to Field with 3D Diorama */}
            <TraceabilityJourney
              lang={lang}
              onOpenDataHub={() => setDataHubOpen(true)}
            />

            {/* Section 4: 3 Simple Steps & No-Internet Channels */}
            <Features lang={lang} />

            {/* Section 5: Real-time Stats */}
            <Stats lang={lang} />
          </>
        )}
      </main>

      {/* Section 6: Simple Farmer Helpline Footer */}
      <Footer
        lang={lang}
        onOpenDataHub={() => setDataHubOpen(true)}
      />

      {/* Advanced Official Data Hub Modal (Preserving Turso DB & Excel Export) */}
      <DataHubModal
        isOpen={dataHubOpen}
        onClose={() => setDataHubOpen(false)}
      />
    </div>
  );
}
