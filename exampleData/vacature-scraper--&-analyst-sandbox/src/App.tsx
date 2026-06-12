import React, { useState, useEffect } from "react";
import { 
  Globe, 
  Shield, 
  ShieldAlert, 
  CheckCircle2, 
  AlertTriangle, 
  Search, 
  Zap, 
  Settings, 
  Code, 
  FileJson, 
  FileText, 
  Compass, 
  BookOpen, 
  Cpu, 
  ArrowRight, 
  Clock, 
  Database,
  HelpCircle,
  ExternalLink
} from "lucide-react";
import { PRESET_TARGETS, VacancyTarget } from "./data/targets";
import HeaderList from "./components/HeaderList";
import EvasionGuide from "./components/EvasionGuide";
import CodeBlueprints from "./components/CodeBlueprints";

interface ScanResult {
  success: boolean;
  url: string;
  status?: number;
  statusText?: string;
  duration: number;
  headers?: Record<string, string>;
  hasBotProtection?: boolean;
  detectedProtections?: string[];
  contentType?: string;
  isJSON?: boolean;
  snippet?: string;
  error?: string;
  aiRecommendation: string;
}

export default function App() {
  // Application State
  const [selectedPresetId, setSelectedPresetId] = useState<string>("mock-open");
  const [targetUrl, setTargetUrl] = useState<string>("mock-open");
  const [requestMethod, setRequestMethod] = useState<"simple" | "stealth" | "mock-vpn" | "api-discovery">("simple");
  const [customKeyValues, setCustomKeyValues] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<"ai-advice" | "headers" | "snippet" | "guide" | "code">("ai-advice");
  
  // Scraper results and statistics
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [loadingStep, setLoadingStep] = useState<string>("");
  const [scanHistory, setScanHistory] = useState<Array<{ url: string; date: string; status: number; success: boolean }>>([]);

  // Auto-populate URL on preset click
  const handleSelectPreset = (preset: VacancyTarget) => {
    setSelectedPresetId(preset.id);
    setTargetUrl(preset.url);
  };

  // Convert custom headers from key-value text in textarea into an object
  const parseCustomHeaders = (): Record<string, string> => {
    const parsed: Record<string, string> = {};
    if (!customKeyValues.trim()) return parsed;
    
    customKeyValues.split("\n").forEach((line) => {
      const parts = line.split(":");
      if (parts.length >= 2) {
        const key = parts[0].trim();
        const value = parts.slice(1).join(":").trim();
        if (key) parsed[key] = value;
      }
    });
    return parsed;
  };

  // Run the Scrape and Bot-detector Proxy
  const handleExecuteScan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetUrl) return;

    setIsLoading(true);
    setScanResult(null);
    setActiveTab("ai-advice");

    // Loading steps milestones simulation for interactive design
    const steps = [
      "Initialiseren van de HTTP Scraper Node...",
      "Resolven van DNS en instellen van headers footprint...",
      requestMethod === "stealth" ? "Genereren van realistische Sec-Ch-Ua en Chrome handshakes..." :
      requestMethod === "mock-vpn" ? "Roteren van client IP met residentiële X-Forwarded headers..." :
      requestMethod === "api-discovery" ? "Configureren voor gewenste JSON-REST payloads..." :
      "Versturen van anonieme netwerk-fetch...",
      "Analyseren van TLS handshakes en HTTP response-buffers...",
      "Scannen op Bot-preventie signatures (Cloudflare, Web Application Firewalls)...",
      "Inroepen van Gemini AI voor strategische scraping aanbevelingen..."
    ];

    let currentStep = 0;
    setLoadingStep(steps[currentStep]);
    const stepInterval = setInterval(() => {
      if (currentStep < steps.length - 1) {
        currentStep++;
        setLoadingStep(steps[currentStep]);
      }
    }, 1200);

    try {
      const parsedHeaders = parseCustomHeaders();
      const response = await fetch("/api/analyze-target", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          url: targetUrl,
          requestType: requestMethod,
          customHeaders: parsedHeaders,
        }),
      });

      const data = await response.json();
      setScanResult(data);

      // Save into offline local history
      if (data.success) {
        setScanHistory((prev) => [
          {
            url: data.url,
            date: new Date().toLocaleTimeString(),
            status: data.status || 0,
            success: true
          },
          ...prev.slice(0, 9),
        ]);
      } else {
        setScanHistory((prev) => [
          {
            url: targetUrl,
            date: new Date().toLocaleTimeString(),
            status: 500,
            success: false
          },
          ...prev.slice(0, 9),
        ]);
      }
    } catch (err: any) {
      console.error(err);
      setScanResult({
        success: false,
        url: targetUrl,
        duration: 0,
        error: err.message || "Er is een serververbindingsfout opgetreden.",
        aiRecommendation: "De backend server is momenteel onbereikbaar of weigerde de verbinding. Start de ontwikkelserver opnieuw op."
      });
    } finally {
      clearInterval(stepInterval);
      setIsLoading(false);
      setLoadingStep("");
    }
  };

  // Run automatically on first render for SnelWerk (mock-open) so the dashboard lands already populated!
  useEffect(() => {
    handleSelectPreset(PRESET_TARGETS[0]);
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 selection:bg-blue-500/30 selection:text-blue-200">
      
      {/* HEADER BAR */}
      <header className="border-b border-slate-900 bg-slate-950/80 backdrop-blur sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-white shadow-lg shadow-blue-500/10">
              <Cpu size={22} className="animate-pulse" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white font-sans flex items-center gap-2">
                Vacature Scraper Lab <span className="text-[10px] font-mono bg-blue-900/40 text-blue-400 border border-blue-900/60 px-2 py-0.5 rounded-full uppercase">Fullstack v1.2</span>
              </h1>
              <p className="text-xs text-slate-400">
                Inspecteren, testen en decontamineren van botpreventies op Nederlandse vacaturepagina's
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 self-end sm:self-auto">
            <div className="flex items-center gap-1.5 text-xs text-slate-400 bg-slate-900/60 py-1.5 px-3 rounded-lg border border-slate-800">
              <Clock size={13} className="text-slate-500" />
              <span>UTC Lab-time: <strong>10:01</strong></span>
            </div>
            <a 
              href="#evasion-manual" 
              onClick={() => { setActiveTab("guide"); }}
              className="text-xs text-blue-400 hover:text-blue-300 font-medium py-1.5 px-3 rounded-lg bg-blue-500/5 hover:bg-blue-500/10 border border-blue-500/15 flex items-center gap-1 transition-colors"
            >
              <BookOpen size={12} />
              <span>Handboek</span>
            </a>
          </div>
        </div>
      </header>

      {/* DASHBOARD HERO BANNER */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        
        {/* EDUCATIONAL PILL */}
        <div id="intro-card" className="mb-8 p-5 rounded-xl bg-gradient-to-r from-slate-900 to-blue-950/40 border border-slate-800 p-6 relative overflow-hidden">
          <div className="absolute right-0 top-0 translate-x-12 -translate-y-6 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl pointer-events-none"></div>
          <h2 className="text-base font-semibold text-slate-100 flex items-center gap-2">
            <Shield className="text-blue-400" size={18} />
            Hacking Vacancies: HTML Scrapen vs. Direct-API Hijacking
          </h2>
          <p className="text-sm text-slate-400 mt-2 leading-relaxed max-w-4xl">
            De meeste recruitment-websites proberen automatische indexatie door algemene scripts tegen te gaan met systemen zoals <strong>Cloudflare</strong> of 
            door simpelweg IP-reeksen van servers te blokkeren. Deze testopstelling helpt je om 
            verschillende footprinting-tactieken te testen op echte en gesimuleerde targets, en demonstreert hoe je met 
            schone headers, IP-simulatie en AI de botbarrières herkent en passeert. 
          </p>
        </div>

        {/* BENTO GRID MAIN CONTAINER */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* LEFT COLUMN: CONTROL DECK (5 Panels out of 12) */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            
            {/* PANEL 1: TARGET PRESETS & SELECTOR */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-slate-200 uppercase tracking-wide flex items-center gap-1.5">
                  <Compass size={15} className="text-blue-400" />
                  1. Target Selectie ({PRESET_TARGETS.length})
                </h3>
                <span className="text-[10px] font-mono text-slate-500">Klik om te inladen</span>
              </div>

              {/* Targets directory lists */}
              <div className="space-y-2 max-h-80 overflow-y-auto pr-1 custom-scrollbar">
                {PRESET_TARGETS.map((preset) => {
                  const isSelected = selectedPresetId === preset.id || targetUrl === preset.url;
                  
                  // Label color coding
                  let categoryColor = "bg-slate-800 text-slate-400";
                  if (preset.category === "Overheid") categoryColor = "bg-orange-950/50 text-orange-400 border border-orange-900/30";
                  if (preset.category === "Intermediair") categoryColor = "bg-purple-950/50 text-purple-400 border border-purple-900/30";
                  if (preset.category === "Platform") categoryColor = "bg-teal-950/50 text-teal-400 border border-teal-900/30";
                  if (preset.category === "Test-Lab") categoryColor = "bg-blue-950/50 text-blue-400 border border-blue-900/30 font-semibold";

                  // Bot Shield indicator
                  let shieldColor = "text-emerald-400";
                  if (preset.protection === "Gemiddeld") shieldColor = "text-amber-500";
                  if (preset.protection === "Hoog") shieldColor = "text-rose-500 animate-pulse";
                  if (preset.protection === "Lab-Simulatie") shieldColor = "text-cyan-400";

                  return (
                    <button
                      key={preset.id}
                      onClick={() => handleSelectPreset(preset)}
                      className={`w-full text-left p-2.5 rounded-lg border transition-all flex items-start justify-between gap-3 ${
                        isSelected 
                          ? "bg-slate-800/80 border-blue-500/50 shadow-md shadow-blue-500/5 text-white" 
                          : "bg-slate-950/40 border-slate-800 hover:border-slate-700 text-slate-400"
                        }`}
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className={`text-[9px] px-1.5 py-0.5 rounded-sm uppercase tracking-wider ${categoryColor}`}>
                            {preset.category}
                          </span>
                          <span className="text-xs font-mono text-slate-500 truncate">{preset.techStack}</span>
                        </div>
                        <h4 className={`text-xs font-semibold mt-1 truncate ${isSelected ? "text-slate-100" : "text-slate-300"}`}>
                          {preset.name}
                        </h4>
                        <p className="text-[10px] text-slate-500 truncate font-mono mt-0.5">{preset.url}</p>
                      </div>
                      
                      <div className="flex flex-col items-end gap-1 flex-shrink-0">
                        <span className="text-[9px] text-slate-500 font-mono">Shield</span>
                        <span className={`text-xs flex items-center gap-1 font-semibold ${shieldColor}`}>
                          <Shield size={10} />
                          {preset.protection}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Show target description tips based on selection */}
              {PRESET_TARGETS.some(p => p.id === selectedPresetId) && (
                <div className="mt-4 p-3 bg-slate-950/60 rounded-lg border border-slate-800 text-xs">
                  <div className="font-semibold text-slate-300 flex items-center gap-1 mb-1">
                    <Zap size={12} className="text-amber-400" />
                    Technisch Profiel & Extra Tip:
                  </div>
                  <p className="text-slate-400 leading-relaxed">
                    {PRESET_TARGETS.find(p => p.id === selectedPresetId)?.tips}
                  </p>
                </div>
              )}
            </div>

            {/* PANEL 2: SCRAPE SETTINGS CONFIG */}
            <form onSubmit={handleExecuteScan} className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
              <h3 className="text-sm font-semibold text-slate-200 uppercase tracking-wide flex items-center gap-1.5">
                <Settings size={15} className="text-blue-500" />
                2. Scraper Parameters
              </h3>

              {/* URL String Input */}
              <div>
                <label className="block text-[11px] font-mono text-slate-400 uppercase tracking-wider mb-1.5">
                  Doel URL (Website of lokaal element)
                </label>
                <div className="relative">
                  <Globe size={14} className="absolute left-3 top-3 text-slate-500" />
                  <input
                    type="text"
                    value={targetUrl}
                    onChange={(e) => {
                      setTargetUrl(e.target.value);
                      setSelectedPresetId(""); // clear focus
                    }}
                    placeholder="Voer een vacature URL in (bijv. https://...) "
                    className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs font-mono text-slate-100 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                    required
                  />
                </div>
              </div>

              {/* Request Methods selector grid */}
              <div>
                <label className="block text-[11px] font-mono text-slate-400 uppercase tracking-wider mb-2">
                  Strategische aanvalsmethode (Request type)
                </label>
                <div className="grid grid-cols-2 gap-2">
                  
                  {/* Option 1: Simple Default node-fetch */}
                  <button
                    type="button"
                    onClick={() => setRequestMethod("simple")}
                    className={`p-2.5 rounded-lg border text-left flex flex-col justify-between transition-all ${
                      requestMethod === "simple"
                        ? "bg-slate-800/80 border-blue-500 text-slate-200"
                        : "bg-slate-950/50 border-slate-800 hover:border-slate-700 text-slate-400"
                    }`}
                  >
                    <span className="text-xs font-bold block">Klassiek Fetch</span>
                    <span className="text-[9px] text-slate-500 mt-1">Standaard HTTP request, detecteerbaar</span>
                  </button>

                  {/* Option 2: Stealth Headers Chromium */}
                  <button
                    type="button"
                    onClick={() => setRequestMethod("stealth")}
                    className={`p-2.5 rounded-lg border text-left flex flex-col justify-between transition-all ${
                      requestMethod === "stealth"
                        ? "bg-slate-800/80 border-blue-500 text-slate-200"
                        : "bg-slate-950/50 border-slate-800 hover:border-slate-700 text-slate-400"
                    }`}
                  >
                    <span className="text-xs font-bold block flex items-center gap-1 text-emerald-400">
                      Browser Headers
                    </span>
                    <span className="text-[9px] text-slate-500 mt-1">Imiteert Chrome Windows footprint</span>
                  </button>

                  {/* Option 3: VPN Client Forward IP Rotator */}
                  <button
                    type="button"
                    onClick={() => setRequestMethod("mock-vpn")}
                    className={`p-2.5 rounded-lg border text-left flex flex-col justify-between transition-all ${
                      requestMethod === "mock-vpn"
                        ? "bg-slate-800/80 border-blue-500 text-slate-200"
                        : "bg-slate-950/50 border-slate-800 hover:border-slate-700 text-slate-400"
                    }`}
                  >
                    <span className="text-xs font-bold block flex items-center gap-1 text-cyan-400">
                      IP Routering
                    </span>
                    <span className="text-[9px] text-slate-500 mt-1">Voorziet in residentiële X-Forwarded headers</span>
                  </button>

                  {/* Option 4: Direct Endpoint Hijacker (Accept JSON) */}
                  <button
                    type="button"
                    onClick={() => setRequestMethod("api-discovery")}
                    className={`p-2.5 rounded-lg border text-left flex flex-col justify-between transition-all ${
                      requestMethod === "api-discovery"
                        ? "bg-slate-800/80 border-blue-500 text-slate-200"
                        : "bg-slate-950/50 border-slate-800 hover:border-slate-700 text-slate-400"
                    }`}
                  >
                    <span className="text-xs font-bold block flex items-center gap-1 text-purple-400">
                      Directe API
                    </span>
                    <span className="text-[9px] text-slate-500 mt-1">Dwingt pure JSON af (WP-json, REST feeds)</span>
                  </button>
                </div>
              </div>

              {/* Custom Injected headers area */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] font-mono text-slate-400 uppercase tracking-wider">
                    Aangepaste headers handmatig injecteren (Optioneel)
                  </label>
                  <span className="text-[9px] text-slate-500 font-mono">Sleutel : Waarde per regel</span>
                </div>
                <textarea
                  value={customKeyValues}
                  onChange={(e) => setCustomKeyValues(e.target.value)}
                  placeholder="X-My-Token: e7739a8bc4&#10;Authorization: Bearer mock-jwt-string"
                  rows={2}
                  className="w-full p-2 bg-slate-950 border border-slate-800 rounded-lg text-xs font-mono text-slate-300 focus:outline-none focus:border-blue-500 placeholder:text-slate-600 focus:ring-1 focus:ring-blue-500 transition-all resize-none"
                />
              </div>

              {/* Start Analyze submit button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold py-2.5 rounded-lg text-xs font-mono uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-md shadow-blue-600/10 disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <>
                    <div className="h-4 w-4 border-2 border-slate-400 border-t-white rounded-full animate-spin"></div>
                    <span>Inspecteren...</span>
                  </>
                ) : (
                  <>
                    <Zap size={14} className="fill-current" />
                    <span>Run Analyse & Testopstelling</span>
                  </>
                )}
              </button>
            </form>

            {/* PANEL 3: LOCAL OFFLINE ANALYSE HISTORIE */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm">
              <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wide flex items-center gap-1.5 mb-3">
                <Database size={15} className="text-slate-400" />
                Recente Scans ({scanHistory.length})
              </h3>
              {scanHistory.length === 0 ? (
                <p className="text-xs text-slate-500 italic text-center py-2 font-mono">Noch geen scans uitgevoerd in deze sessie.</p>
              ) : (
                <div className="space-y-1.5 max-h-40 overflow-y-auto">
                  {scanHistory.map((h, i) => (
                    <div key={i} className="flex items-center justify-between text-xs font-mono bg-slate-950/55 p-2 rounded border border-slate-850">
                      <div className="truncate flex-1 pr-3">
                        <span className="text-slate-500">[{h.date}]</span>{" "}
                        <span className="text-slate-300 font-semibold">{h.url}</span>
                      </div>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded ${h.status === 200 ? "bg-emerald-900/30 text-emerald-400" : "bg-rose-950/50 text-rose-450"}`}>
                        HTTP {h.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>

          {/* RIGHT COLUMN: ACTIONABLE ANALYSIS DECK (7 Panels out of 12) */}
          <div className="lg:col-span-12 xl:col-span-7 flex flex-col gap-6">
            
            {/* IF LOADING: SHOW INTERACTIVE COMPILING PROGRESS BAR */}
            {isLoading && (
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 flex flex-col items-center justify-center text-center min-h-[400px]">
                <div className="h-16 w-16 mb-6 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-400 animate-spin">
                  <Settings size={30} />
                </div>
                <h3 className="text-base font-semibold text-slate-200">Test-omgeving Draait...</h3>
                <p className="text-xs text-blue-400 font-mono mt-2 bg-blue-900/30 border border-blue-900/50 px-3 py-1.5 rounded">
                  {loadingStep || "Bezig met verwerken..."}
                </p>
                <div className="w-64 bg-slate-950 h-1.5 rounded-full overflow-hidden mt-6 border border-slate-850">
                  <div className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full animate-[loading-bar_8s_infinite] w-2/3"></div>
                </div>
                <p className="text-[10px] text-slate-500 mt-6 leading-relaxed max-w-sm">
                  We sturen de browser handshakes direct vanaf de Node docker container naar de doel-URL of de lokale gesimuleerde WAF.
                </p>
              </div>
            )}

            {/* IF NOT LOADED YET: SHOW EMPTY STATE CALL TO ACTION */}
            {!isLoading && !scanResult && (
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center flex flex-col items-center justify-center min-h-[400px]">
                <div className="h-14 w-14 mb-4 rounded-full bg-slate-950 border border-slate-800 flex items-center justify-center text-slate-500 shadow-inner">
                  <Database size={24} />
                </div>
                <h3 className="text-base font-semibold text-slate-300">Gereed voor Netwerkanalyse</h3>
                <p className="text-xs text-slate-500 mt-2 max-w-md leading-relaxed">
                  Selecteer een van de presets aan de linkerkant (bijvoorbeeld de <strong>Mock Site</strong>) en klik op <strong>Run Analyse</strong> om te zien hoe botpreventie systemen reageren op de scraper en de headers ontcijferen.
                </p>
                
                {/* Visual arrow directions guide */}
                <div className="mt-8 flex items-center gap-3 text-xs bg-slate-950 p-3 rounded-lg border border-slate-850 text-slate-400 font-mono">
                  <span>Presethorizon</span>
                  <ArrowRight size={14} className="text-slate-500 animate-[bounce-x_1.5s_infinite]" />
                  <span className="text-blue-400">Inspecteer Headers</span>
                  <ArrowRight size={14} className="text-slate-500" />
                  <span className="text-emerald-400">Genereer AI Advies</span>
                </div>
              </div>
            )}

            {/* IF SCAN RESULT RETURNED: MAIN HUB OF TELEMETRY */}
            {!isLoading && scanResult && (
              <div className="flex flex-col gap-6">
                
                {/* DIAGNOSTIC TOP BANNER (STATUS & PERFORMANCE METRIC) */}
                <div className={`border rounded-xl p-5 ${
                  scanResult.success && scanResult.status === 200 
                    ? "bg-slate-900 border-emerald-500/20 shadow-lg shadow-emerald-500/5" 
                    : "bg-slate-900 border-slate-800"
                }`}>
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">Doel-URL Resultaat</span>
                      <h3 className="text-sm font-bold text-slate-200 mt-0.5 break-all flex items-center gap-1.5 flex-wrap">
                        <Globe size={14} className="text-blue-400" />
                        {scanResult.url}
                      </h3>
                    </div>

                    <div className="flex items-center gap-4 flex-wrap">
                      {/* Response status stamp badge */}
                      <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 text-center flex items-center gap-2">
                        {scanResult.status === 200 ? (
                          <CheckCircle2 size={16} className="text-emerald-400" />
                        ) : (
                          <AlertTriangle size={16} className="text-amber-500" />
                        )}
                        <div className="text-left font-mono">
                          <div className="text-[9px] text-slate-500 uppercase leading-none">HTTP Status</div>
                          <div className={`text-sm font-bold ${scanResult.status === 200 ? "text-emerald-400" : "text-amber-500"}`}>
                            {scanResult.status || "FAIL"} {scanResult.statusText || ""}
                          </div>
                        </div>
                      </div>

                      {/* Speed duration badge */}
                      <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 text-center flex items-center gap-2">
                        <Clock size={16} className="text-cyan-400" />
                        <div className="text-left font-mono">
                          <div className="text-[9px] text-slate-500 uppercase leading-none font-sans">Snelheid</div>
                          <div className="text-sm font-bold text-slate-200">
                            {scanResult.duration} <span className="text-xs font-normal text-slate-500">ms</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Anti-Bot detection warnings row */}
                  <div className="mt-4 pt-4 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-950/60 p-3 rounded-lg border border-slate-850">
                    <div className="flex items-center gap-2">
                      <div className={`p-1.5 rounded-md ${scanResult.hasBotProtection ? "bg-rose-500/10 text-rose-450" : "bg-emerald-500/10 text-emerald-400"}`}>
                        {scanResult.hasBotProtection ? <ShieldAlert size={16} /> : <CheckCircle2 size={16} />}
                      </div>
                      <div>
                        <div className="text-xs font-bold text-slate-200">
                          {scanResult.hasBotProtection ? "Bot-Beveiliging / WAF Actief!" : "Geen actieve WAF gedetecteerd"}
                        </div>
                        <p className="text-[10px] text-slate-500 mt-0.5">
                          {scanResult.hasBotProtection 
                            ? "Het verzoek vertoont signatures of is geblokkeerd." 
                            : "De HTML content is binnengehaald zonder duidelijke firewall blokkade."}
                        </p>
                      </div>
                    </div>

                    {scanResult.hasBotProtection && scanResult.detectedProtections && (
                      <div className="flex flex-wrap gap-1">
                        {scanResult.detectedProtections.map((p, idx) => (
                          <span key={idx} className="text-[9px] px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/20 font-mono">
                            {p}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* VISUAL LAYOUTS OF TABS (AI, HEADERS, SNIPPET) */}
                <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-sm">
                  
                  {/* Tabs header nav */}
                  <div className="bg-slate-950 border-b border-slate-850 px-4 flex overflow-x-auto custom-scrollbar">
                    
                    <button
                      onClick={() => setActiveTab("ai-advice")}
                      className={`py-3.5 px-4 font-mono text-xs font-bold border-b-2 transition-colors flex items-center gap-1.5 flex-shrink-0 cursor-pointer ${
                        activeTab === "ai-advice"
                          ? "border-blue-500 text-blue-400 bg-slate-900/40"
                          : "border-transparent text-slate-500 hover:text-slate-300"
                      }`}
                    >
                      <Cpu size={14} />
                      AI Advies &amp; Strategie
                    </button>

                    <button
                      onClick={() => setActiveTab("headers")}
                      className={`py-3.5 px-4 font-mono text-xs font-bold border-b-2 transition-colors flex items-center gap-1.5 flex-shrink-0 cursor-pointer ${
                        activeTab === "headers"
                          ? "border-blue-500 text-blue-400 bg-slate-900/40"
                          : "border-transparent text-slate-500 hover:text-slate-300"
                      }`}
                    >
                      <Database size={14} />
                      Response Headers
                    </button>

                    <button
                      onClick={() => setActiveTab("snippet")}
                      className={`py-3.5 px-4 font-mono text-xs font-bold border-b-2 transition-colors flex items-center gap-1.5 flex-shrink-0 cursor-pointer ${
                        activeTab === "snippet"
                          ? "border-blue-500 text-blue-400 bg-slate-900/40"
                          : "border-transparent text-slate-500 hover:text-slate-300"
                      }`}
                    >
                      {scanResult.isJSON ? <FileJson size={14} /> : <FileText size={14} />}
                      HTML / JSON Snippet
                    </button>

                    <button
                      onClick={() => setActiveTab("guide")}
                      className={`py-3.5 px-4 font-mono text-xs font-bold border-b-2 transition-colors flex items-center gap-1.5 flex-shrink-0 cursor-pointer ${
                        activeTab === "guide"
                          ? "border-blue-500 text-blue-400 bg-slate-900/40"
                          : "border-transparent text-slate-500 hover:text-slate-300"
                      }`}
                    >
                      <BookOpen size={14} />
                      Scraping Handboek
                    </button>

                    <button
                      onClick={() => setActiveTab("code")}
                      className={`py-3.5 px-4 font-mono text-xs font-bold border-b-2 transition-colors flex items-center gap-1.5 flex-shrink-0 cursor-pointer ${
                        activeTab === "code"
                          ? "border-blue-500 text-blue-400 bg-slate-900/40"
                          : "border-transparent text-slate-500 hover:text-slate-300"
                      }`}
                    >
                      <Code size={14} className="text-blue-400" />
                      Code Blauwdrukken (Python/JS)
                    </button>
                  </div>

                  {/* Tabs content block */}
                  <div className="p-6">
                    
                    {/* TAB A: AI DIAGNOSTICS DECK */}
                    {activeTab === "ai-advice" && (
                      <div className="space-y-4">
                        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                          <div>
                            <h4 className="text-xs font-mono font-bold uppercase text-slate-400 tracking-wider">
                              AI Scraper Architectuur Rapport
                            </h4>
                            <p className="text-[10px] text-slate-500 mt-0.5">Aangedreven door Gemini 3.5 Flash</p>
                          </div>
                          
                          {scanResult.isJSON && (
                            <span className="text-[10px] bg-purple-950/40 text-purple-400 border border-purple-900/50 px-2 py-0.5 rounded-full font-mono font-bold uppercase">
                              JSON API Gevonden
                            </span>
                          )}
                        </div>

                        {/* Recommendation rich text sandbox */}
                        <div className="prose prose-invert prose-sm max-w-none text-slate-300 leading-relaxed font-sans text-xs space-y-3">
                          {scanResult.aiRecommendation ? (
                            scanResult.aiRecommendation.split("\n").map((line, lidx) => {
                              // Standard markdown parsing helpers
                              if (line.startsWith("### ")) {
                                return (
                                  <h5 key={lidx} className="text-sm font-semibold text-white mt-4 first:mt-0 font-sans tracking-tight">
                                    {line.replace("### ", "")}
                                  </h5>
                                );
                              }
                              if (line.startsWith("## ")) {
                                return (
                                  <h4 key={lidx} className="text-base font-semibold text-blue-400 mt-5 font-sans tracking-tight">
                                    {line.replace("## ", "")}
                                  </h4>
                                );
                              }
                              if (line.startsWith("**") && line.endsWith("**")) {
                                return (
                                  <p key={lidx} className="font-bold text-slate-200 mt-2 font-sans">
                                    {line.replace(/\*\*/g, "")}
                                  </p>
                                );
                              }
                              if (line.startsWith("- ") || line.startsWith("* ")) {
                                return (
                                  <div key={lidx} className="flex items-start gap-2 pl-2">
                                    <span className="text-blue-500 mt-1 flex-shrink-0">•</span>
                                    <p className="m-0 text-slate-300">
                                      {/* Simple bold text replacement helper */}
                                      {line.slice(2).split("**").map((section, idx) => 
                                        idx % 2 === 1 ? <strong key={idx} className="text-slate-100 font-semibold">{section}</strong> : section
                                      )}
                                    </p>
                                  </div>
                                );
                              }
                              // Parse standard text line with potential bold tags
                              return (
                                <p key={lidx} className="m-0 text-slate-350">
                                  {line.split("**").map((section, idx) => 
                                    idx % 2 === 1 ? <strong key={idx} className="text-slate-100 font-semibold">{section}</strong> : section
                                  )}
                                </p>
                              );
                            })
                          ) : (
                            <p className="italic text-slate-500">Geen rapport gegenereerd.</p>
                          )}
                        </div>
                      </div>
                    )}

                    {/* TAB B: RESPONSE HEADERS LIST */}
                    {activeTab === "headers" && (
                      <HeaderList headers={scanResult.headers || {}} />
                    )}

                    {/* TAB C: RAW CODE EDITOR WRAPPINGS */}
                    {activeTab === "snippet" && (
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                            <Code size={13} />
                            Respons Payload-fragment (Eerste 3.5kb)
                          </span>
                          <span className="text-[10px] font-mono text-slate-500">
                            Grootte: ~{scanResult.snippet?.length || 0} tekens
                          </span>
                        </div>
                        
                        {scanResult.snippet ? (
                          <div className="relative">
                            <pre className="p-4 bg-slate-950 border border-slate-800 rounded-lg text-[11px] font-mono text-slate-300 overflow-x-auto max-h-96 select-all custom-scrollbar leading-relaxed">
                              {scanResult.snippet}
                            </pre>
                            <div className="absolute top-2 right-2 px-2 py-0.5 bg-slate-900 border border-slate-800 rounded text-[9px] text-slate-500 font-mono">
                              Click to Select All
                            </div>
                          </div>
                        ) : (
                          <div className="p-6 text-center italic text-slate-600 text-xs font-mono bg-slate-950/40 rounded-lg border border-slate-850">
                            De respons bevat geen tekstuele body of is mislukt tijdens download.
                          </div>
                        )}

                        <div className="bg-slate-950/50 p-3 rounded-lg border border-slate-850 text-[11px] text-slate-400 leading-relaxed font-sans">
                          <strong>Analyse tip:</strong> Zoek in deze HTML naar elementen zoals <code>&lt;script&gt;</code>, 
                          <code>JSON.parse</code>, <code>id="root"</code>, of job-data arrays. Als de code ontzettend lang en 
                          onleesbaar is, maar geen vacatures bevat, kan er een javascript render check of cloudflare proxy actief zijn.
                        </div>
                      </div>
                    )}

                    {/* TAB D: HANDBOOK ON EVASIONS */}
                    {activeTab === "guide" && (
                      <EvasionGuide />
                    )}

                    {/* TAB E: PROGRAMMATIC CODE BLUEPRINTS GENERATOR */}
                    {activeTab === "code" && (
                      <CodeBlueprints currentUrl={scanResult.url} />
                    )}

                  </div>
                </div>

              </div>
            )}

          </div>

        </div>

        {/* BOTTOM SECTION: DETAILED ANSWERS TO THE USER OVER botprevention */}
        <section id="faq-section" className="mt-12 border-t border-slate-900 pt-10">
          <div className="max-w-4xl mx-auto space-y-6">
            <h3 className="text-lg font-bold text-white font-sans tracking-tight mb-6 text-center">
              Veelgestelde vragen over Bot-preventie &amp; Vacatures Crawford
            </h3>

            <div className="bg-slate-900/60 p-5 rounded-xl border border-slate-800 space-y-2">
              <h4 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
                <HelpCircle size={15} className="text-blue-400" />
                Heeft 'werkenbijdefensie.nl' botpreventie?
              </h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                <strong>Ja, zeer sterk.</strong> Defensie is een overheidsinstantie (Rijksoverheid) en maakt deel uit van een kritiek defensienetwerk. Hun websites draaien achter federale proxies en cloud-beveiligingen (vaak Akamai / Cloudflare). Ze herkennen cloud-IP's direct. Scrapen op deze site vereist dat je rücksichtslos imiteert hoe een reguliere sollicitant klikt via een residentiële proxy, of dat je op zoek gaat naar een openbaar vacature XML/RSS-extractie-kanaal van hun leverancier.
              </p>
            </div>

            <div className="bg-slate-900/60 p-5 rounded-xl border border-slate-800 space-y-2">
              <h4 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
                <HelpCircle size={15} className="text-blue-400" />
                Heeft 'barnes.nl/vacatures' botpreventie?
              </h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                <strong>Gemiddeld.</strong> Barnes Recruitment is een private partij. Ze hebben geen zware federale firewalls, maar ze gebruiken wel standaard systemen die aggressively herhaalde IP-queries weigeren (Rate Limiting). Dit kun je gemakkelijk omzeilen door een pauze (cooldown) van 1 tot 3 seconden in te bouwen tussen elke vacature die je opvraagt, of door hun XML-sitemap direct te indexeren.
              </p>
            </div>

            <div className="bg-slate-900/60 p-5 rounded-xl border border-slate-800 space-y-2">
              <h4 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
                <HelpCircle size={15} className="text-blue-400" />
                Wat is het geheim van die vriend met de prijzen-scraper?
              </h4>
              <p className="text-xs text-slate-400 leading-relaxed font-sans mt-1">
                Zijn vriend gebruikt <strong>"API Endpoint Hijacking"</strong>. In plaats van de frontend (de visuele HTML van de website) te scrapen en met jQuery/Cheerio de titels op te sporen, kijkt hij in de Network Tab van de browser welke API de website zelf aanroept. 
                <br /><br />
                Bijna alle moderne websites laden hun data asynchroon in. Zij sturen een verborgen request naar bijvoorbeeld: <code>https://domeinnaam.nl/wp-json/wp/v2/pages</code> of een interne gateway <code>https://domeinnaam.nl/api/v1/jobs</code>. Als je dat JSON-endpoint rechtstreeks aanroept, krijg je direct schone, gestructureerde data terug zonder HTML te hoeven parsen en zonder dat de HTML-bot-beveiliging getriggerd wordt!
              </p>
            </div>

            <div className="bg-slate-900/60 p-5 rounded-xl border border-slate-800 space-y-2">
              <h4 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
                <HelpCircle size={15} className="text-blue-400" />
                Waarom is een VPN met wisselende IP-adressen cruciaal?
              </h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Elk server-IP heeft een reputatie-score. Wanneer je vanaf één server-IP (zoals dit AI-platform of een AWS instantie) herhaaldelijk dezelfde site aanvraagt, roept dat direct argwaan op. Bedrijven blokkeren cloud-datacenter providers (zoals Google Cloud, Microsoft Azure, AWS) categorisch. Een <strong>residentiële roterende proxy (VPN)</strong> zorgt ervoor dat elk individueel request via een andere consumenten-router (thuisnetwerk) in de wereld gaat. Voor de doelsite lijkt het alsof duizenden unieke mensen de vacatures bekijken in plaats van één machine.
              </p>
            </div>
          </div>
        </section>

      </main>

      {/* FOOTER */}
      <footer className="border-t border-slate-900 bg-slate-950 py-10 text-slate-500 mt-20 text-xs font-mono">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <p className="text-slate-400 font-sans font-bold">Vacature Scraper- &amp; Analyst-Sandbox</p>
            <p className="mt-1">Ontwikkeld als interactieve testomgeving en informatief hulpmiddel voor webontwikkeling.</p>
          </div>
          <p className="mt-1 md:mt-0">&copy; 2026 Google AI Studio Build. Gebruik scrapers uitsluitend volgens de Robots.txt richtlijnen en toepasselijke wetgeving.</p>
        </div>
      </footer>

    </div>
  );
}
