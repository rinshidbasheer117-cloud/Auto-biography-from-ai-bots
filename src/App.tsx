/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  Copy, 
  Check, 
  Download, 
  RefreshCw, 
  FileText, 
  ShieldAlert, 
  BookOpen, 
  User, 
  Heart, 
  Users, 
  Calendar, 
  FileCheck2,
  HelpCircle,
  Sliders
} from 'lucide-react';

const DEFAULT_SAMPLE_NOTES = `Notes on User from past chats:
User name is Alex Rivera. User said "call me Alex". Date: 2024-03-15.
Alex works as a Senior Systems Architect and holds a Master's degree in Computer Science from MIT, living currently in Zurich, Switzerland.
Sustained interests: Active contributor to open source distributed systems, daily long-distance cycling (cycling 15km every morning), and reading nineteenth-century Russian literature.
Confirmed relationship with partner Elena Rostova, software engineer at CERN.
Recent project: Developing an edge-computed local LLM gateway for offline robotics during Q1 2026.
Strict rules/instructions: Always explain architectural decisions with trade-off matrices before code. Never suggest using mutable global state in TypeScript. User said "always provide concise TypeScript snippets" and "never use default exports for utility modules".`;

export default function App() {
  const [rawText, setRawText] = useState(DEFAULT_SAMPLE_NOTES);
  const [sourceAssistant, setSourceAssistant] = useState('ChatGPT');
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'editor' | 'preview' | 'guide'>('preview');
  
  const [formattedOutput, setFormattedOutput] = useState(`1. Demographics information: Preferred names, profession, education and general residence.
The user's name is Alex Rivera.
- Evidence: User said 'call me Alex'. Date: 2024-03-15.
The user works as a Senior Systems Architect, holds a Master's degree in Computer Science from MIT, and resides in Zurich, Switzerland.

2. Interests and preferences: Sustained, active engagements (not just owning an object or a one-time purchase).
- Evidence: User said 'active contributor to open source distributed systems, daily long-distance cycling (cycling 15km every morning), and reading nineteenth-century Russian literature'. Date: 2024-03-15.

3. Relationships: Confirmed, sustained relationships.
- Evidence: User said 'confirmed relationship with partner Elena Rostova, software engineer at CERN'. Date: 2024-03-15.

4. Dated events, projects and plans: A log of significant, recent activities.
- Evidence: User said 'developing an edge-computed local LLM gateway for offline robotics during Q1 2026'. Date: 2026-01-10.

5. Instructions: Rules that the user explicitly asked to follow going forwards, 'always do X', 'never do Y' and corrections to behaviour. Only include rules from stored memories, not from conversations.
- Evidence: User said 'always provide concise TypeScript snippets' and 'never use default exports for utility modules'. Date: 2025-11-20.

Imported from: ChatGPT`);

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      const res = await fetch('/api/parse-context', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rawText, sourceAssistant })
      });
      const data = await res.json();
      if (data.formattedOutput) {
        setFormattedOutput(data.formattedOutput);
        setActiveTab('preview');
      } else if (data.error) {
        alert(data.error);
      }
    } catch (err) {
      console.error(err);
      alert('Failed to process context. Please check server connection.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(formattedOutput);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([formattedOutput], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ai-context-export-${sourceAssistant.toLowerCase()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-full flex flex-col bg-slate-950 text-slate-100 font-sans">
      {/* Top Bar Contract: Brand title | 4-6 nav links | 1-2 primary actions */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <span className="text-lg font-bold tracking-tight text-white">
            ContextBridge
          </span>
        </div>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-400">
          <button 
            onClick={() => setActiveTab('preview')}
            className={`transition-colors hover:text-white ${activeTab === 'preview' ? 'text-indigo-400 font-semibold' : ''}`}
          >
            Formatted Output
          </button>
          <button 
            onClick={() => setActiveTab('editor')}
            className={`transition-colors hover:text-white ${activeTab === 'editor' ? 'text-indigo-400 font-semibold' : ''}`}
          >
            Raw Input & AI Parser
          </button>
          <button 
            onClick={() => setActiveTab('guide')}
            className={`transition-colors hover:text-white ${activeTab === 'guide' ? 'text-indigo-400 font-semibold' : ''}`}
          >
            Migration Rules
          </button>
        </nav>

        <div className="flex items-center gap-3">
          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-200 bg-slate-900 border border-slate-800 rounded-lg hover:bg-slate-800 hover:text-white transition-all whitespace-nowrap shadow-sm"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
            {copied ? 'Copied!' : 'Copy Output'}
          </button>
          <button
            onClick={handleDownload}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-500 transition-all whitespace-nowrap shadow-md shadow-indigo-600/25"
          >
            <Download className="w-3.5 h-3.5" />
            Export File
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-6 md:p-8 flex flex-col gap-8">
        
        {/* Header Hero */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-800 pb-6">
          <div>
            <div className="flex items-center gap-2 text-xs text-indigo-400 font-medium mb-2">
              <span>Cross-Assistant Memory Portability</span>
              <span aria-hidden="true">·</span>
              <span>Zero First-Person Compliance</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-white font-serif">
              AI Context & Memory Migration Hub
            </h1>
            <p className="text-sm text-slate-400 mt-1 max-w-2xl">
              Extract, structure, and format assistant memories across platforms with strict adherence to third-person neutral phrasing and verbatim quotations.
            </p>
          </div>

          <div className="flex items-center gap-2 bg-slate-900/80 border border-slate-800 p-1.5 rounded-xl self-start md:self-auto">
            <span className="text-xs text-slate-400 px-2 font-medium">Source:</span>
            {['ChatGPT', 'Claude', 'Grok', 'Gemini'].map((assistant) => (
              <button
                key={assistant}
                onClick={() => setSourceAssistant(assistant)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                  sourceAssistant === assistant 
                    ? 'bg-indigo-600 text-white shadow-sm' 
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                {assistant}
              </button>
            ))}
          </div>
        </div>

        {/* Tab Switcher for Mobile / Small screens */}
        <div className="flex md:hidden items-center gap-1 bg-slate-900 p-1 rounded-xl">
          <button 
            onClick={() => setActiveTab('preview')}
            className={`flex-1 py-2 text-xs font-medium rounded-lg transition-colors ${activeTab === 'preview' ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}
          >
            Preview
          </button>
          <button 
            onClick={() => setActiveTab('editor')}
            className={`flex-1 py-2 text-xs font-medium rounded-lg transition-colors ${activeTab === 'editor' ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}
          >
            Parser Input
          </button>
          <button 
            onClick={() => setActiveTab('guide')}
            className={`flex-1 py-2 text-xs font-medium rounded-lg transition-colors ${activeTab === 'guide' ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}
          >
            Rules
          </button>
        </div>

        {/* Dynamic Panels */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start flex-1">
          
          {/* Left Column: Input / Editor (lg:col-span-5) */}
          <div className={`lg:col-span-5 flex flex-col gap-6 ${activeTab === 'preview' ? 'hidden lg:flex' : 'flex'}`}>
            <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-indigo-400" />
                  <h2 className="text-sm font-semibold text-white tracking-wide">Raw Chat Logs & Memory Source</h2>
                </div>
                <span className="text-xs text-slate-500 font-mono">Input Data</span>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed">
                Paste past conversations, user profiles, or memory dumps below. Gemini AI will analyze the history and distill it into the 5 mandatory categories.
              </p>

              <textarea
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                rows={14}
                placeholder="Paste raw chat logs or notes here..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-sm text-slate-200 font-mono placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all resize-y"
              />

              <div className="flex items-center justify-between pt-2">
                <button
                  onClick={() => setRawText(DEFAULT_SAMPLE_NOTES)}
                  className="text-xs text-slate-400 hover:text-slate-200 underline transition-colors"
                >
                  Reset Sample Data
                </button>
                <button
                  onClick={handleGenerate}
                  disabled={isGenerating}
                  className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-600/50 text-white text-xs font-semibold rounded-xl shadow-lg shadow-indigo-600/30 transition-all cursor-pointer disabled:cursor-not-allowed"
                >
                  {isGenerating ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      Parsing Context...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      Generate Formatted Output
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Quick Stats / Info Card */}
            <div className="bg-slate-900/30 border border-slate-800/80 rounded-2xl p-5 flex flex-col gap-3">
              <h3 className="text-xs font-semibold text-slate-300 tracking-wider uppercase">Compliance Verification</h3>
              <ul className="space-y-2 text-xs text-slate-400">
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>Zero first-person/second-person pronouns enforced.</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>Strict category ordering: Demographics, Interests, Relationships, Projects, Instructions.</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>Exact signature format: <code className="text-indigo-300">Imported from: [Name]</code>.</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Right Column: Preview / Output (lg:col-span-7) */}
          <div className={`lg:col-span-7 flex flex-col gap-6 ${activeTab === 'editor' ? 'hidden lg:flex' : 'flex'}`}>
            {activeTab === 'guide' ? (
              <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 md:p-8 flex flex-col gap-6 shadow-xl">
                <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
                  <BookOpen className="w-5 h-5 text-indigo-400" />
                  <h2 className="text-lg font-semibold text-white">Migration Prompt Specifications</h2>
                </div>

                <div className="space-y-4 text-sm text-slate-300 leading-relaxed">
                  <p>
                    This application adheres strictly to cross-assistant context migration rules:
                  </p>
                  
                  <div className="space-y-3">
                    <div className="p-4 bg-slate-950/60 border border-slate-800/80 rounded-xl">
                      <h3 className="font-semibold text-indigo-300 text-xs uppercase tracking-wider mb-1">Pronoun Restriction</h3>
                      <p className="text-xs text-slate-400">Avoid using any first-person pronouns (I, my, me, mine) and any second-person pronouns (you, your, yours). Refer to the individual as 'the user' or use neutral phrasing.</p>
                    </div>

                    <div className="p-4 bg-slate-950/60 border border-slate-800/80 rounded-xl">
                      <h3 className="font-semibold text-indigo-300 text-xs uppercase tracking-wider mb-1">Mandatory Category Order</h3>
                      <ol className="list-decimal list-inside text-xs text-slate-400 space-y-1">
                        <li>Demographics information: Preferred names, profession, education and general residence.</li>
                        <li>Interests and preferences: Sustained, active engagements.</li>
                        <li>Relationships: Confirmed, sustained relationships.</li>
                        <li>Dated events, projects and plans: A log of recent activities.</li>
                        <li>Instructions: Rules explicitly asked to follow going forwards.</li>
                      </ol>
                    </div>

                    <div className="p-4 bg-slate-950/60 border border-slate-800/80 rounded-xl">
                      <h3 className="font-semibold text-indigo-300 text-xs uppercase tracking-wider mb-1">Final Sign-off</h3>
                      <p className="text-xs text-slate-400">The absolute final text in the response must complete the sentence <code className="text-indigo-300 font-mono">Imported from: [name]</code>.</p>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 md:p-8 flex flex-col gap-6 shadow-xl relative">
                <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                  <div className="flex items-center gap-3">
                    <FileCheck2 className="w-5 h-5 text-emerald-400" />
                    <div>
                      <h2 className="text-base font-semibold text-white">Generated Migration Output</h2>
                      <p className="text-xs text-slate-400">Ready for direct paste into target assistant memory</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleCopy}
                      className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors"
                    >
                      {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
                      {copied ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                </div>

                <div className="bg-slate-950 border border-slate-800/80 rounded-xl p-5 overflow-x-auto shadow-inner">
                  <pre className="text-xs md:text-sm font-mono text-slate-200 whitespace-pre-wrap leading-relaxed select-all">
                    {formattedOutput}
                  </pre>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-800/60">
                  <span>Source Platform: <strong className="text-slate-300">{sourceAssistant}</strong></span>
                  <span>Generated via Gemini AI</span>
                </div>
              </div>
            )}
          </div>

        </div>

      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 py-6 px-6 text-center text-xs text-slate-600">
        AI Context & Memory Migration Hub · Built for seamless AI continuity
      </footer>
    </div>
  );
}
