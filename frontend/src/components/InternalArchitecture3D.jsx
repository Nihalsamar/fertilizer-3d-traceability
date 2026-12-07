import React, { useState, useEffect } from 'react';
import {
  Play, Pause, ChevronLeft, ChevronRight, Layers, ShieldCheck,
  Cpu, Database, Box, Radio, ArrowLeft, Eye, Code2, Sparkles
} from 'lucide-react';
import ArchitectureCanvas3D from './3d/ArchitectureCanvas3D';
import {
  CONSORTIUM_ORGS,
  TX_SCENARIOS,
  ARCHITECTURE_STEPS,
  COMPONENT_DICTIONARY
} from '../data/architectureData';

export default function InternalArchitecture3D({ lang = 'en', onBackToFarmer }) {
  const [activeStep, setActiveStep] = useState(0);
  const [selectedScenarioIdx, setSelectedScenarioIdx] = useState(1); // Default: PublishCertificate (Org1 + Org6)
  const [isPlaying, setIsPlaying] = useState(true);
  const [explodeBlock, setExplodeBlock] = useState(false);
  const [cameraPreset, setCameraPreset] = useState(null);
  const [showTechMode, setShowTechMode] = useState(true);

  const scenario = TX_SCENARIOS[selectedScenarioIdx];
  const currentStep = ARCHITECTURE_STEPS[activeStep];

  // Auto-advance through the 7 steps when isPlaying is true
  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => {
      setCameraPreset(null);
      setActiveStep((prev) => (prev + 1) % ARCHITECTURE_STEPS.length);
    }, 4800);
    return () => clearInterval(timer);
  }, [isPlaying]);

  const handleSelectStep = (idx) => {
    setIsPlaying(false);
    setCameraPreset(null);
    setActiveStep(idx);
  };

  const handlePreset = (preset) => {
    setIsPlaying(false);
    setCameraPreset(preset);
    if (preset === 'block') {
      setExplodeBlock(true);
      setActiveStep(6);
    } else if (preset === 'orderer') {
      setActiveStep(3);
    } else if (preset === 'peers') {
      setActiveStep(1);
    }
  };

  return (
    <div className="pt-20 pb-20 px-4 sm:px-8 max-w-7xl mx-auto space-y-8">
      {/* Header Banner */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 glass-panel p-6 rounded-3xl border border-white/15 bg-gradient-to-r from-[#0f172a]/90 via-[#0B0B0C] to-[#1e1b4b]/60">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-3 py-1 rounded-full text-[11px] font-mono font-bold bg-[#38BDF8]/20 text-[#38BDF8] border border-[#38BDF8]/40">
              HYPERLEDGER FABRIC CONSORTIUM • 3D ARCHITECTURE MODE
            </span>
            <span className="px-2.5 py-1 rounded-full text-[11px] font-mono bg-[#10B981]/20 text-[#3DDC84] border border-[#10B981]/30">
              KisanTraceChannel
            </span>
          </div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl text-white tracking-tight">
            {lang === 'hi'
              ? 'ब्लॉकचेन आंतरिक संरचना और लाइव 3D कार्यप्रणाली'
              : 'Internal Blockchain Architecture & Live 3D Execution'}
          </h1>
          <p className="text-xs sm:text-sm text-[#A1A1AA] mt-1 max-w-3xl">
            {lang === 'hi'
              ? 'देखें कि कैसे Orderer1-3 (Raft), 6 संस्थाओं के Peer नोड्स, MSP पहचान, Chaincode, CouchDB और Block (Header, Data, Metadata) आपस में काम करते हैं।'
              : 'Explore how Raft Orderers, 6 Organization Peers, CA & MSP Identity Gates, Chaincode, CouchDB World State, ESP32 IoT Sensors, and Block internals operate step-by-step.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {onBackToFarmer && (
            <button
              onClick={onBackToFarmer}
              className="px-4 py-2.5 rounded-full border border-white/20 bg-white/5 hover:bg-white/10 text-xs font-semibold text-white flex items-center gap-1.5 transition-all"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{lang === 'hi' ? 'किसान पोर्टल पर लौटें' : 'Back to Farmer Portal'}</span>
            </button>
          )}
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className={`px-5 py-2.5 rounded-full text-xs font-bold flex items-center gap-2 transition-all ${
              isPlaying
                ? 'bg-[#FF6A1A] text-white shadow-glow-orange'
                : 'bg-[#10B981] text-white shadow-glow-green'
            }`}
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>
              {isPlaying
                ? (lang === 'hi' ? 'डेमो रोकें (Pause)' : 'Pause Live Demo')
                : (lang === 'hi' ? 'लाइव 3D डेमो चलाएं' : 'Play 7-Step 3D Demo')}
            </span>
          </button>
        </div>
      </div>

      {/* Transaction Scenario & Camera Presets Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
        {/* Scenario Picker (Endorsement Policy Selector) */}
        <div className="lg:col-span-8 glass-panel p-3 rounded-2xl border border-white/10 flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-mono uppercase text-[#A1A1AA] px-2">
            {lang === 'hi' ? 'ट्रांजैक्शन चुनें:' : 'Simulate Tx:'}
          </span>
          {TX_SCENARIOS.map((sc, idx) => (
            <button
              key={sc.id}
              onClick={() => setSelectedScenarioIdx(idx)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all border ${
                selectedScenarioIdx === idx
                  ? 'bg-[#38BDF8]/20 border-[#38BDF8] text-white font-semibold'
                  : 'border-white/10 text-white/70 hover:bg-white/5'
              }`}
            >
              {lang === 'hi' ? sc.labelHi : sc.labelEn}
            </button>
          ))}
        </div>

        {/* Camera Focus & Explode Block Controls */}
        <div className="lg:col-span-4 glass-panel p-3 rounded-2xl border border-white/10 flex flex-wrap items-center justify-end gap-2">
          <button
            onClick={() => handlePreset('overview')}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-all flex items-center gap-1 ${
              cameraPreset === 'overview'
                ? 'bg-white/15 border-white/40 text-white'
                : 'border-white/10 text-white/70 hover:bg-white/5'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Overview</span>
          </button>
          <button
            onClick={() => handlePreset('orderer')}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-all ${
              cameraPreset === 'orderer'
                ? 'bg-[#3B82F6]/25 border-[#3B82F6] text-white'
                : 'border-white/10 text-white/70 hover:bg-white/5'
            }`}
          >
            Raft Orderers
          </button>
          <button
            onClick={() => {
              const next = !explodeBlock;
              setExplodeBlock(next);
              if (next) handlePreset('block');
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5 ${
              explodeBlock || activeStep === 6
                ? 'bg-[#FF6A1A]/25 border-[#FF6A1A] text-[#FF6A1A]'
                : 'border-white/10 text-white/80 hover:bg-white/5'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>{explodeBlock ? 'Collapse Block' : 'Explode Block #1043'}</span>
          </button>
        </div>
      </div>

      {/* Main 3D Architecture Viewport */}
      <ArchitectureCanvas3D
        activeStep={activeStep}
        scenario={scenario}
        explodeBlock={explodeBlock}
        cameraPreset={cameraPreset}
        lang={lang}
      />

      {/* 7-Step Interactive Pipeline Selector */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
        {ARCHITECTURE_STEPS.map((st, idx) => (
          <button
            key={st.step}
            onClick={() => handleSelectStep(idx)}
            className={`p-3 rounded-2xl text-left border transition-all ${
              activeStep === idx
                ? 'bg-gradient-to-br from-[#38BDF8]/25 to-[#3B82F6]/20 border-[#38BDF8] text-white shadow-lg scale-[1.02]'
                : 'glass-panel border-white/10 text-white/65 hover:bg-white/5 hover:text-white'
            }`}
          >
            <div className="flex items-center justify-between mb-1">
              <span className={`w-5 h-5 rounded-full text-[10px] font-mono font-bold flex items-center justify-center ${
                activeStep === idx ? 'bg-[#38BDF8] text-[#0B0B0C]' : 'bg-white/10 text-white/80'
              }`}>
                {st.step}
              </span>
              {activeStep === idx && <span className="w-2 h-2 rounded-full bg-[#3DDC84] animate-ping" />}
            </div>
            <div className="text-[11px] font-bold leading-snug line-clamp-2">
              {lang === 'hi' ? st.titleHi : st.titleEn}
            </div>
          </button>
        ))}
      </div>

      {/* Active Step Deep-Dive & Live Block / Payload Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Step Explanation + Involved Components */}
        <div className="lg:col-span-7 glass-panel p-6 sm:p-8 rounded-3xl border border-white/15 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-white/10">
            <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-[#38BDF8]/15 text-[#38BDF8] border border-[#38BDF8]/30">
              {lang === 'hi' ? currentStep.badgeHi : currentStep.badgeEn}
            </span>

            <button
              onClick={() => setShowTechMode(!showTechMode)}
              className="text-xs font-mono px-3 py-1 rounded-full border border-white/15 text-white/80 hover:bg-white/5 flex items-center gap-1.5"
            >
              <Code2 className="w-3.5 h-3.5 text-[#A855F7]" />
              <span>{showTechMode ? 'Tech Trace: ON' : 'Tech Trace: OFF'}</span>
            </button>
          </div>

          <div>
            <h2 className="font-display font-bold text-xl sm:text-2xl text-white mb-2">
              {lang === 'hi' ? currentStep.titleHi : currentStep.titleEn}
            </h2>
            <p className="text-sm text-[#E4E4E7] leading-relaxed font-light">
              {lang === 'hi' ? currentStep.simpleHi : currentStep.simpleEn}
            </p>
          </div>

          {showTechMode && (
            <div className="bg-black/40 p-4 rounded-2xl border border-[#A855F7]/30 text-xs leading-relaxed">
              <div className="font-mono font-bold text-[#A855F7] mb-1 flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5" />
                <span>UNDER THE HOOD (FABRIC PROTOCOL)</span>
              </div>
              <p className="text-[#D4D4D8] font-mono text-[11.5px]">{currentStep.techEn}</p>
            </div>
          )}

          {/* Active Nodes Chips */}
          <div>
            <div className="text-[11px] font-mono uppercase text-[#A1A1AA] mb-2">
              {lang === 'hi' ? 'इस चरण में सक्रिय घटक:' : 'Active Nodes in this Step:'}
            </div>
            <div className="flex flex-wrap gap-2">
              {currentStep.involvedNodes.map((n) => (
                <span key={n} className="px-3 py-1 rounded-full bg-white/5 border border-white/15 text-xs font-mono text-[#3DDC84]">
                  ● {n}
                </span>
              ))}
            </div>
          </div>

          {/* Step Prev / Next */}
          <div className="flex items-center justify-between pt-4 border-t border-white/10">
            <button
              onClick={() => handleSelectStep(Math.max(0, activeStep - 1))}
              disabled={activeStep === 0}
              className="px-4 py-2 rounded-full border border-white/15 text-xs font-semibold text-white/80 hover:bg-white/5 disabled:opacity-30 flex items-center gap-1.5"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>{lang === 'hi' ? 'पिछला चरण' : 'Previous Step'}</span>
            </button>
            <button
              onClick={() => handleSelectStep(Math.min(ARCHITECTURE_STEPS.length - 1, activeStep + 1))}
              disabled={activeStep === ARCHITECTURE_STEPS.length - 1}
              className="px-5 py-2 rounded-full bg-[#38BDF8] text-[#0B0B0C] text-xs font-bold hover:opacity-90 disabled:opacity-30 flex items-center gap-1.5"
            >
              <span>{lang === 'hi' ? 'अगला चरण' : 'Next Step'}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Right: Live Transaction Payload, Endorsement Policy & Block Anatomy */}
        <div className="lg:col-span-5 space-y-4">
          {/* Active Transaction & RWSet Box */}
          <div className="glass-panel p-5 rounded-3xl border border-white/15 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-[#FF6A1A]">
                LIVE TX: {scenario.fn}
              </span>
              <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-[#10B981]/15 text-[#3DDC84] border border-[#10B981]/30">
                Policy: {scenario.policyText.split('→')[1]?.trim() || scenario.policyText}
              </span>
            </div>

            <div>
              <div className="text-[10.5px] font-mono uppercase text-[#A1A1AA] mb-1">1. Proposal Payload (Signed by MSP)</div>
              <pre className="bg-black/60 p-3 rounded-xl border border-white/10 text-[11px] font-mono text-[#38BDF8] overflow-x-auto">
                {scenario.payloadPreview}
              </pre>
            </div>

            <div>
              <div className="text-[10.5px] font-mono uppercase text-[#A1A1AA] mb-1">2. Simulated Read-Write Set (RWSet)</div>
              <pre className="bg-black/60 p-3 rounded-xl border border-white/10 text-[11px] font-mono text-[#3DDC84] overflow-x-auto">
                {scenario.rwSetPreview}
              </pre>
            </div>
          </div>

          {/* Inside Block #1043 Anatomy Card */}
          <div className="glass-panel p-5 rounded-3xl border border-white/15 space-y-2.5">
            <div className="flex items-center justify-between mb-1">
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-white flex items-center gap-1.5">
                <Box className="w-4 h-4 text-[#FF6A1A]" />
                <span>Inside Block #1043 (3 Layers)</span>
              </h3>
              <button
                onClick={() => {
                  setExplodeBlock(true);
                  handlePreset('block');
                }}
                className="text-[11px] font-mono text-[#38BDF8] hover:underline"
              >
                Inspect in 3D →
              </button>
            </div>

            <div className="p-2.5 rounded-xl bg-[#38BDF8]/10 border border-[#38BDF8]/30 text-[11.5px]">
              <span className="font-mono font-bold text-[#38BDF8]">1. Block Header:</span>{' '}
              <span className="text-white/80">Block #1043 • PrevHash: <code className="text-white">0x9c4e..81a2</code> • DataHash: <code className="text-white">0x3b7f..c901</code></span>
            </div>
            <div className="p-2.5 rounded-xl bg-[#FF6A1A]/10 border border-[#FF6A1A]/30 text-[11.5px]">
              <span className="font-mono font-bold text-[#FF6A1A]">2. Block Data:</span>{' '}
              <span className="text-white/80">Ordered Transaction Envelopes + Endorsed RWSets + MSP Signatures</span>
            </div>
            <div className="p-2.5 rounded-xl bg-[#10B981]/10 border border-[#10B981]/30 text-[11.5px]">
              <span className="font-mono font-bold text-[#3DDC84]">3. Block Metadata:</span>{' '}
              <span className="text-white/80">Orderer1 Raft Signature + Peer VSCC/MVCC Valid Bitmask <code className="text-[#3DDC84]">[VALID]</code></span>
            </div>
          </div>
        </div>
      </div>

      {/* Reference Breakdown: 6 Organizations & MSP Role Mapping + Core Components */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* 6 Consortium Orgs & MSP Mapping */}
        <div className="lg:col-span-7 glass-panel p-6 rounded-3xl border border-white/10">
          <h3 className="font-display font-bold text-lg text-white mb-4 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#38BDF8]" />
            <span>
              {lang === 'hi'
                ? '6 कंसोर्टियम संस्थाएं व MSP भूमिका मैपिंग'
                : '6 Consortium Organizations & MSP Role Mapping'}
            </span>
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {CONSORTIUM_ORGS.map((org) => (
              <div key={org.id} className="bg-black/40 p-3.5 rounded-2xl border border-white/10 flex flex-col justify-between">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-white" style={{ color: org.color }}>
                    {org.short} • {org.name.split(' ')[0]}
                  </span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/10 text-white/80">
                    {org.peer}
                  </span>
                </div>
                <div className="text-[11px] font-mono text-[#A1A1AA] mb-1">
                  MSP: <span className="text-white">{org.msp}</span> • {org.ca}
                </div>
                <div className="text-[11px] text-white/75 font-light">
                  {lang === 'hi' ? org.roleHi : org.roleEn}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Core Architectural Components Explained */}
        <div className="lg:col-span-5 glass-panel p-6 rounded-3xl border border-white/10 space-y-3">
          <h3 className="font-display font-bold text-lg text-white mb-2 flex items-center gap-2">
            <Database className="w-5 h-5 text-[#10B981]" />
            <span>
              {lang === 'hi'
                ? 'ब्लॉक और नोड्स के मुख्य घटक'
                : 'How Orderer, Peer, MSP & Storage Work'}
            </span>
          </h3>
          {COMPONENT_DICTIONARY.map((comp) => (
            <div key={comp.id} className="bg-black/40 p-3.5 rounded-2xl border border-white/10">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold" style={{ color: comp.color }}>
                  {comp.name}
                </span>
                <span className="text-[10px] font-mono text-white/50">{comp.tag}</span>
              </div>
              <p className="text-[11.5px] text-[#D4D4D8] font-light leading-relaxed">
                {lang === 'hi' ? comp.descHi : comp.descEn}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
