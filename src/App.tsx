import React, { useState, useEffect } from "react";
import { 
  Briefcase, 
  MapPin, 
  Sparkles, 
  Upload, 
  Filter, 
  CheckCircle, 
  TrendingUp, 
  ChevronRight, 
  Search, 
  FileText, 
  X, 
  Info, 
  AlertCircle, 
  ChevronDown, 
  RefreshCw, 
  Building2, 
  ChevronUp, 
  ArrowUpRight, 
  Target, 
  HelpCircle,
  Award,
  ExternalLink,
  Globe
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { 
  ParsedResume, 
  DEFAULT_MARTIJN_PARSED, 
  DEFAULT_MARTIJN_RESUME_TEXT 
} from "./data";

export interface MatchDetails {
  jobId: string;
  matchPercentage: number;
  rating: "Below Level" | "On Par" | "Above Level";
  explanation: string;
  keyMatches: string[];
  keyGaps: string[];
}

export interface JobWithMatch {
  id: string;
  title: string;
  company: string;
  city: string;
  type: "secondment" | "freelance" | "permanent";
  rate: string;
  description: string;
  requirements: string[];
  distance: number;
  match: MatchDetails;
  url: string;
  source?: string;
}

export default function App() {
  // State management
  const [resume, setResume] = useState<ParsedResume>(DEFAULT_MARTIJN_PARSED);
  const [cvText, setCvText] = useState<string>(DEFAULT_MARTIJN_RESUME_TEXT);
  const [searchQuery, setSearchQuery] = useState<string>("");
  
  // Job contract filters - Secondment and others are enabled by default
  const [selectedTypes, setSelectedTypes] = useState<string[]>(["secondment", "freelance", "permanent"]);
  
  // Distance from Almere in km limit (default 50km)
  const [maxDistance, setMaxDistance] = useState<string>("50");
  
  // Level Fit Ratings Filter
  const [selectedFitRatings, setSelectedFitRatings] = useState<string[]>([
    "Below Level", "On Par", "Above Level"
  ]);

  // Minimum Match percentage to display
  const [minMatchScore, setMinMatchScore] = useState<number>(55);

  // Deep Search (meerdere bronnen) is enabled by default
  const [deepSearch, setDeepSearch] = useState<boolean>(true);

  // Sources config
  const [selectedSources, setSelectedSources] = useState<string[]>([]);
  const [customSources, setCustomSources] = useState<string[]>([]);
  const [newCustomSourceInput, setNewCustomSourceInput] = useState<string>("");

  // Paste single vacancy manually states
  const [showPasteJobModal, setShowPasteJobModal] = useState<boolean>(false);
  const [pastedJobText, setPastedJobText] = useState<string>("");
  const [pastedJobUrl, setPastedJobUrl] = useState<string>("");
  const [aligningPastedJob, setAligningPastedJob] = useState<boolean>(false);

  const [jobs, setJobs] = useState<JobWithMatch[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [parsing, setParsing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  
  // UI interaction states
  const [selectedJob, setSelectedJob] = useState<JobWithMatch | null>(null);
  const [showUploadModal, setShowUploadModal] = useState<boolean>(false);
  const [customFileText, setCustomFileText] = useState<string>("");
  const [isLiveGemini, setIsLiveGemini] = useState<boolean>(true);
  const [expandedJobIds, setExpandedJobIds] = useState<string[]>([]);

  // Toggle list element expansion
  const toggleJobExpand = (id: string) => {
    if (expandedJobIds.includes(id)) {
      setExpandedJobIds(expandedJobIds.filter(item => item !== id));
    } else {
      setExpandedJobIds([...expandedJobIds, id]);
    }
  };

  // Fetch jobs combined with Gemini evaluation
  const fetchJobs = async (currentResume: ParsedResume) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/jobs/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resume: currentResume,
          types: selectedTypes,
          maxDistance,
          searchQuery,
          deepSearch,
          selectedSources,
          customSources
        })
      });
      if (!res.ok) {
        throw new Error("Unable to retrieve matching jobs.");
      }
      const data = await res.json();
      setJobs(data.jobs || []);
      setIsLiveGemini(!data.isMock);
    } catch (err: any) {
      setError(err.message || "Failed to establish database connection.");
    } finally {
      setLoading(false);
    }
  };

  // Execute jobs fetch when filters change or resume is replaced
  useEffect(() => {
    if (resume) {
      fetchJobs(resume);
    }
  }, [selectedTypes, maxDistance, searchQuery, resume, deepSearch, selectedSources, customSources]);

  // Parse custom resume
  const handleParseCustomResume = async () => {
    if (!customFileText.trim()) {
      setError("Please paste or provide resume text first.");
      return;
    }
    setParsing(true);
    setError(null);
    try {
      const res = await fetch("/api/resume/parse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: customFileText })
      });
      if (!res.ok) {
        throw new Error("Resume processing failed.");
      }
      const data = await res.json();
      setResume(data);
      setCvText(customFileText);
      setShowUploadModal(false);
      // Fetch fresh jobs for newly parsed resume
      await fetchJobs(data);
    } catch (err: any) {
      setError(err.message || "Error parsing resume contents.");
    } finally {
      setParsing(false);
    }
  };

  // Submit raw manually pasted vacancy text to get evaluated and fitted instantly!
  const handleAlignRawJob = async () => {
    if (!pastedJobText.trim()) {
      setError("Plak alstublieft eerst de vacaturetekst.");
      return;
    }
    setAligningPastedJob(true);
    setError(null);
    try {
      const res = await fetch("/api/jobs/align-custom", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resume,
          rawText: pastedJobText,
          jobUrl: pastedJobUrl
        })
      });
      if (!res.ok) {
        throw new Error("Mislukt om vacature te verwerken en te evalueren.");
      }
      const newAlignedJob: JobWithMatch = await res.json();
      
      // Prepend to current job list and open details
      setJobs(prevJobs => {
        // Keep unique jobs
        const filtered = prevJobs.filter(j => j.id !== newAlignedJob.id);
        return [newAlignedJob, ...filtered];
      });
      setSelectedJob(newAlignedJob);
      setPastedJobText("");
      setPastedJobUrl("");
      setShowPasteJobModal(false);
    } catch (err: any) {
      setError(err.message || "Fout bij het uitlijnen van de vacature.");
    } finally {
      setAligningPastedJob(false);
    }
  };

  // Trigger loading Default Martijn CV
  const handleResetToMartijn = () => {
    setResume(DEFAULT_MARTIJN_PARSED);
    setCvText(DEFAULT_MARTIJN_RESUME_TEXT);
    fetchJobs(DEFAULT_MARTIJN_PARSED);
  };

  // Filter jobs based on Suitability level, minimum match score, and sort by Match Fit Score in descending order
  const displayedJobs = jobs
    .filter(job => 
      job.match && 
      selectedFitRatings.includes(job.match.rating) &&
      (job.match.matchPercentage || 0) >= minMatchScore
    )
    .sort((a, b) => (b.match?.matchPercentage || 0) - (a.match?.matchPercentage || 0));

  // Helper colors for Fit ratings
  const getRatingStyle = (rating: "Below Level" | "On Par" | "Above Level") => {
    switch (rating) {
      case "Below Level":
        return {
          bg: "bg-amber-50 text-amber-700 border-amber-200",
          badge: "bg-amber-100 text-amber-800",
          text: "text-amber-700",
          fill: "bg-amber-500",
          desc: "Below current career capacity (Junior/Basic tasks)"
        };
      case "On Par":
        return {
          bg: "bg-emerald-50 text-emerald-800 border-emerald-100",
          badge: "bg-emerald-100 text-emerald-900",
          text: "text-emerald-700",
          fill: "bg-emerald-600",
          desc: "Perfect match with current skillset"
        };
      case "Above Level":
        return {
          bg: "bg-indigo-50 text-indigo-800 border-indigo-100",
          badge: "bg-indigo-100 text-indigo-900",
          text: "text-indigo-700",
          fill: "bg-indigo-600",
          desc: "Stretches goals, career growth potential"
        };
    }
  };

  const getContractName = (type: string) => {
    switch (type) {
      case "secondment": return "Secondment (Deta)";
      case "freelance": return "Freelance (Interim)";
      case "permanent": return "Permanent (Vast)";
      default: return type;
    }
  };

  // Handle local text file uploads
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      setCustomFileText(text);
    };
    reader.readAsText(file);
  };

  return (
    <div id="job-matcher-app" className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans">
      {/* Sleek App Header */}
      <header id="app-header" className="bg-white border-b border-slate-200/80 sticky top-0 z-40 transition-shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-tr from-indigo-600 to-violet-600 text-white p-2.5 rounded-xl shadow-md shadow-indigo-100 flex items-center justify-center">
              <Briefcase className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 font-display">
                Resume Job Matcher <span className="text-sm font-normal text-slate-500 font-mono">v1.2</span>
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Optimize vacancy fit starting from <span className="font-semibold text-slate-700">Almere (Flevoland)</span>
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-3.5">
            {/* Status Indicator */}
            <div className={`text-xs px-2.5 py-1 rounded-full border flex items-center gap-1.5 font-mono ${
              isLiveGemini 
                ? "bg-emerald-50 text-emerald-700 border-emerald-200" 
                : "bg-blue-50 text-blue-700 border-blue-200"
            }`}>
              <div className={`h-2.5 w-2.5 rounded-full animate-pulse ${isLiveGemini ? "bg-emerald-500" : "bg-blue-500"}`}></div>
              {isLiveGemini ? "AI Gemini Engine Active" : "Heuristic Rating Engine Active"}
            </div>

            <button
              id="reset-martijn-btn"
              onClick={handleResetToMartijn}
              className="text-xs text-slate-600 hover:text-indigo-600 border border-slate-200 hover:border-indigo-200 px-3 py-1.5 rounded-lg bg-white flex items-center gap-1.5 hover:bg-slate-50 transition-colors"
              title="Reset configuration to evaluate Martijn Helderman's CV"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Reset to Martijn's Dutch CV
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main id="app-main" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
        
        {error && (
          <div className="bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-xl mb-6 flex items-start gap-3 animate-fade-in">
            <AlertCircle className="h-5 w-5 text-rose-500 shrink-0 mt-0.5" />
            <div className="text-sm flex-1">
              <span className="font-semibold">Notice:</span> {error}
            </div>
            <button onClick={() => setError(null)} className="text-rose-500 hover:text-rose-700">
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {!isLiveGemini && (
          <div className="bg-amber-50 border border-amber-200 text-slate-800 p-4 sm:p-5 rounded-2xl mb-6 flex flex-col sm:flex-row items-start sm:items-center gap-4 shadow-sm animate-fade-in">
            <div className="flex items-start gap-3 flex-1">
              <div className="bg-amber-100 p-2 rounded-xl text-amber-700">
                <Sparkles className="h-5 w-5 text-amber-600 shrink-0 mt-0.5 animate-pulse" />
              </div>
              <div className="text-xs sm:text-sm leading-relaxed">
                <span className="font-bold text-amber-900 block mb-0.5">Gemini Capaciteits-piek Actief</span>
                De AI-modellen van Google ervaren momenteel extreem hoge vraag (503 Service Temp unavailable). De app is automatisch overgeschakeld op ons <strong>slimme offline Heuristische Matchings-algoritme</strong> zodat u direct en zonder vertraging vacatures kunt blijven analyseren. U kunt op de knop rechts klikken om het live opnieuw te proberen.
              </div>
            </div>
            <button 
              onClick={() => {
                if (resume) {
                  fetchJobs(resume);
                }
              }} 
              className="w-full sm:w-auto px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-semibold shrink-0 transition-all shadow-md shadow-amber-250 cursor-pointer text-center"
              title="Probeer opnieuw verbinding te maken met de Gemini AI"
            >
              Opnieuw Proberen
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT SIDEBAR: CV Profile & Multi-filters */}
          <div className="lg:col-span-5 xl:col-span-4 flex flex-col gap-6">
            
            {/* Card 1: Resume Profile card */}
            <div id="cv-profile-card" className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
              <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4 mb-4">
                <div>
                  <span className="text-[10px] text-indigo-600 font-bold uppercase tracking-wider font-mono">Target Candidate</span>
                  <h2 className="text-lg font-bold text-slate-900 font-display mt-0.5">{resume.name}</h2>
                  <p className="text-xs text-slate-600 font-medium leading-normal">{resume.title}</p>
                </div>
                <button
                  id="upload-cv-trigger"
                  onClick={() => {
                    setCustomFileText(cvText);
                    setShowUploadModal(true);
                  }}
                  className="bg-indigo-50 text-indigo-700 hover:bg-indigo-100 p-2.5 rounded-xl transition-colors shrink-0 flex items-center gap-1.5 text-xs font-semibold"
                  title="Upload or paste custom CV details"
                >
                  <Upload className="h-4 w-4" />
                  <span>Replace CV</span>
                </button>
              </div>

              {/* Resume summary */}
              <div className="space-y-4 text-xs">
                <div>
                  <div className="flex items-center gap-1.5 text-slate-500 font-medium mb-1">
                    <MapPin className="h-3.5 w-3.5 text-indigo-600" />
                    <span>Residence Location</span>
                  </div>
                  <p className="text-slate-800 font-semibold pl-5">{resume.location}</p>
                </div>

                <div>
                  <div className="flex items-center gap-1.5 text-slate-500 font-medium mb-1">
                    <Award className="h-3.5 w-3.5 text-indigo-600" />
                    <span>Seniority Range</span>
                  </div>
                  <p className="text-slate-800 pl-5 font-semibold font-mono">{resume.seniority}</p>
                </div>

                <div>
                  <span className="text-slate-500 font-medium block mb-1">Professional Summary</span>
                  <p className="text-slate-600 leading-relaxed bg-slate-50/80 p-2.5 rounded-lg border border-slate-100/60 font-sans italic">
                    "{resume.experienceSummary}"
                  </p>
                </div>

                {/* Highlights */}
                {resume.keyHighlights && resume.keyHighlights.length > 0 && (
                  <div>
                    <span className="text-slate-500 font-medium block mb-1.5">Selected Milestones</span>
                    <ul className="space-y-1.5 pl-3 list-disc text-slate-600">
                      {resume.keyHighlights.slice(0, 3).map((highlight, index) => (
                        <li key={index} className="leading-snug">{highlight}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Skills tags */}
                <div>
                  <span className="text-slate-500 font-medium block mb-2">Parsed Skills ({resume.skills.length})</span>
                  <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto pr-1">
                    {resume.skills.map((skill, index) => (
                      <span 
                        key={index} 
                        className="bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-slate-700 transition-colors text-[10px] sm:text-xs px-2 py-0.5 rounded font-mono font-medium"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Card 2: Strategic Vacancy Filters */}
            <div id="vacancy-filters-card" className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-6">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="text-sm font-semibold text-slate-900 font-display flex items-center gap-1.5">
                  <Filter className="h-4 w-4 text-indigo-600" />
                  Search Vacancy Filters
                </h3>
              </div>

              {/* Job Types */}
              <div className="space-y-2.5">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-widest block">Role Appointment</label>
                <div className="flex flex-col gap-2">
                  {[
                    { id: "secondment", label: "Secondment Jobs (Detachering)", desc: "Contract matches via agency partners" },
                    { id: "freelance", label: "Freelance Jobs (Interim)", desc: "Hourly freelance expert bookings" },
                    { id: "permanent", label: "Permanent Roles (Vast)", desc: "Direct client permanent agreements" }
                  ].map(option => (
                    <label key={option.id} className="relative flex items-start gap-2.5 p-2 rounded-xl hover:bg-slate-50 cursor-pointer border border-transparent hover:border-slate-100 transition-all">
                      <input 
                        type="checkbox"
                        checked={selectedTypes.includes(option.id)}
                        onChange={() => {
                          if (selectedTypes.includes(option.id)) {
                            setSelectedTypes(selectedTypes.filter(t => t !== option.id));
                          } else {
                            setSelectedTypes([...selectedTypes, option.id]);
                          }
                        }}
                        className="mt-1 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 h-4.5 w-4.5 accent-indigo-600 shrink-0" 
                      />
                      <div>
                        <span className="text-xs font-bold text-slate-800">{option.label}</span>
                        <p className="text-[10px] text-slate-500 leading-snug">{option.desc}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              {/* Commute limits from Almere */}
              <div className="space-y-3 pt-2">
                <div className="flex justify-between items-center text-xs">
                  <label className="font-semibold text-slate-500 uppercase tracking-widest block">Max Commute Distance</label>
                  <span className="font-bold text-indigo-600 font-mono">
                    {maxDistance === "any" ? "Heel Nederland (No limit)" : `Within ${maxDistance} km`}
                  </span>
                </div>
                
                <div className="grid grid-cols-2 gap-2 text-center text-xs">
                  {[
                    { val: "10", name: "Almere Center (<10 km)" },
                    { val: "30", name: "Amsterdam Area (<30 km)" },
                    { val: "50", name: "Utrecht / Central (<50 km)" },
                    { val: "any", name: "Heel Nederland" }
                  ].map(p => (
                    <button
                      key={p.val}
                      onClick={() => setMaxDistance(p.val)}
                      className={`py-2 px-1.5 rounded-xl border text-[11px] font-medium leading-tight transition-all ${
                        maxDistance === p.val 
                          ? "bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-100" 
                          : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      {p.name}
                    </button>
                  ))}
                </div>
                <p className="text-[10px] text-slate-500 italic mt-1.5 pl-1 leading-snug">
                  * Distance measured in automobile transit route options from Almere Hub.
                </p>
              </div>

              {/* Career growth matching filters */}
              <div className="space-y-3 pt-2">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-widest block">Level Fit Categorization</label>
                <div className="flex flex-wrap gap-2">
                  {(["Below Level", "On Par", "Above Level"] as const).map(fitCategory => {
                    const isSelected = selectedFitRatings.includes(fitCategory);
                    const styles = getRatingStyle(fitCategory);
                    return (
                      <button
                        key={fitCategory}
                        onClick={() => {
                          if (isSelected) {
                            setSelectedFitRatings(selectedFitRatings.filter(r => r !== fitCategory));
                          } else {
                            setSelectedFitRatings([...selectedFitRatings, fitCategory]);
                          }
                        }}
                        className={`text-xs px-3 py-1.5 rounded-xl border flex items-center gap-1.5 transition-all ${
                          isSelected 
                            ? `${styles.bg} font-semibold ring-1 ring-offset-1 ring-slate-100` 
                            : "bg-slate-100/80 border-slate-200 text-slate-500 opacity-60 hover:opacity-100"
                        }`}
                      >
                        <span className={`h-2 w-2 rounded-full ${styles.fill}`}></span>
                        <span>{fitCategory}</span>
                      </button>
                    );
                  })}
                </div>
                <p className="text-[10px] text-slate-400">
                  Rating lets you toggle Junior, on-par Expert, and growth-oriented Vacancies (Above Level to grow).
                </p>
              </div>

              {/* Minimum Match Percentage Slider */}
              <div id="min-match-slider-container" className="space-y-2.5 pt-4 border-t border-slate-100">
                <div className="flex justify-between items-center text-xs">
                  <label className="font-semibold text-slate-500 uppercase tracking-widest block">Minimaal Match %</label>
                  <span className="font-bold text-indigo-600 font-mono">
                    {minMatchScore}%
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <input 
                    type="range" 
                    min="10" 
                    max="90" 
                    step="5"
                    value={minMatchScore} 
                    onChange={(e) => setMinMatchScore(parseInt(e.target.value, 10))}
                    className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600 outline-none"
                  />
                </div>
                <p className="text-[10px] text-slate-400">
                  Verbergt vacatures die niet goed aansluiten bij de vaardigheden op het geüploade CV.
                </p>
              </div>

              {/* Deep Search Toggle */}
              <div id="deep-search-container" className="space-y-3 pt-4 border-t border-slate-100">
                <div className="flex justify-between items-center text-xs">
                  <label className="font-semibold text-slate-500 uppercase tracking-widest block">Zoekdiepte & Bronnen</label>
                  <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider ${deepSearch ? 'bg-indigo-50 text-indigo-700' : 'bg-slate-100 text-slate-600'}`}>
                    {deepSearch ? 'Deep Search' : 'Standaard'}
                  </span>
                </div>
                <div className="flex flex-col gap-2">
                  <label className="relative flex items-center gap-3 cursor-pointer select-none bg-slate-50 hover:bg-slate-100/70 p-2.5 rounded-xl border border-slate-200/60 transition-all">
                    <input
                      type="checkbox"
                      checked={deepSearch}
                      onChange={(e) => setDeepSearch(e.target.checked)}
                      className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 h-4 w-4 cursor-pointer"
                    />
                    <div className="flex flex-col">
                      <span className="text-xs font-semibold text-slate-700">Dieper Zoeken / Bronnen</span>
                      <span className="text-[10px] text-slate-500">Aanspreken van meerdere bronnen onder motorkap</span>
                    </div>
                  </label>
                </div>

                {deepSearch && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="space-y-3 pt-2 pl-1 border-l-2 border-indigo-150"
                  >
                    <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 block">Selecteer Bronnen om te scannen:</span>
                    <div className="grid grid-cols-2 gap-1.5">
                      {[
                        "Indeed NL", 
                        "Werk.nl", 
                        "Nationale Vacaturebank", 
                        "Werkzoeken.nl", 
                        "Monsterboard", 
                        "WerkenbijDefensie.nl", 
                        "LinkedIn NL", 
                        "Yacht Portal",
                        "opdrachtoverheid.nl",
                        "overheidzzp.nl",
                        "striive.com",
                        "freep.nl",
                        "matchd.nl",
                        "joinuz.nl",
                        "dedetacheerders.nl"
                      ].map((src) => {
                        const active = selectedSources.includes(src);
                        return (
                          <button
                            type="button"
                            key={src}
                            onClick={() => {
                              if (active) {
                                setSelectedSources(selectedSources.filter(s => s !== src));
                              } else {
                                setSelectedSources([...selectedSources, src]);
                              }
                            }}
                            className={`text-[10px] text-left px-2 py-1.5 rounded-lg border transition-all truncate flex items-center gap-1.5 ${
                              active 
                                ? 'bg-indigo-50/70 text-indigo-850 border-indigo-200/65 font-semibold' 
                                : 'bg-slate-50 text-slate-500 border-slate-200/40 opacity-70 hover:opacity-100'
                            }`}
                          >
                            <span className={`h-1.5 w-1.5 rounded-full ${active ? 'bg-indigo-600' : 'bg-slate-350'}`} />
                            <span className="truncate">{src}</span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Custom Source Addec */}
                    <div className="space-y-2 pt-1">
                      <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 block font-display">Voeg eigen site of trefwoord toe:</span>
                      <div className="flex gap-1.5">
                        <input
                          type="text"
                          placeholder="Bijv. werkenbijdefensie.nl..."
                          value={newCustomSourceInput}
                          onChange={(e) => setNewCustomSourceInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              if (newCustomSourceInput.trim()) {
                                setCustomSources([...customSources, newCustomSourceInput.trim()]);
                                setNewCustomSourceInput("");
                              }
                            }
                          }}
                          className="flex-1 text-[11px] px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 font-mono"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (newCustomSourceInput.trim()) {
                              setCustomSources([...customSources, newCustomSourceInput.trim()]);
                              setNewCustomSourceInput("");
                            }
                          }}
                          className="px-2 py-1 bg-indigo-600 text-white text-[10px] rounded-lg hover:bg-indigo-750 transition-colors font-semibold"
                        >
                          Voeg toe
                        </button>
                      </div>

                      {customSources.length > 0 && (
                        <div className="flex flex-wrap gap-1 pt-1">
                          {customSources.map((src, i) => (
                            <span 
                              key={i} 
                              className="inline-flex items-center gap-1 text-[9px] bg-indigo-50 text-indigo-700 border border-indigo-100 px-2 py-0.5 rounded-md font-mono"
                            >
                              <span className="truncate max-w-[125px]">{src}</span>
                              <button 
                                type="button" 
                                onClick={() => setCustomSources(customSources.filter((_, idx) => idx !== i))}
                                className="text-indigo-400 hover:text-indigo-600 font-bold"
                              >
                                &times;
                              </button>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}

                <p className="text-[10px] text-slate-400 italic">
                  * Doorzoekt geselecteerde portals plus uw unieke toegevoegde bronnen (zoals Defensie of Indeed) en stemt dit live af op uw CV.
                </p>
              </div>

              {/* Paste Job Button */}
              <div className="pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowPasteJobModal(true)}
                  className="w-full h-10 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-sm transition-all hover:scale-[1.01] active:scale-[0.99]"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Plak Vacature & Stem Direct Af
                </button>
                <p className="text-[10px] text-slate-400 text-center mt-1.5 leading-snug">
                  Ontwijk bot-blockers! Kopieer een willekeurige vacature op Indeed of Defensie en plak deze hier om live de matchscore te berekenen.
                </p>
              </div>

            </div>

          </div>

          {/* RIGHT VIEW: Jobs Search List */}
          <div className="lg:col-span-7 xl:col-span-8 flex flex-col gap-6">
            
            {/* Search inputs bar */}
            <div id="search-control-bar" className="bg-white border border-slate-200 p-4 rounded-2xl shadow-sm flex flex-col md:flex-row gap-3 items-center">
              <div className="relative w-full flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Filter vacancy by keyword (e.g., Playwright, Oracle APEX, DevOps)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-sans"
                />
                {searchQuery && (
                  <button onClick={() => setSearchQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2 hover:text-slate-700">
                    <X className="h-4 w-4 text-slate-400" />
                  </button>
                )}
              </div>
              <button 
                onClick={() => fetchJobs(resume)}
                className="w-full md:w-auto bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-xs px-4 py-2.5 rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Reload Match</span>
              </button>
            </div>

            {/* Real Scraping Advisory Tip */}
            <div className="bg-emerald-50/70 border border-emerald-200/60 p-4 rounded-2xl text-[11px] text-emerald-950 leading-relaxed flex flex-col gap-3 shadow-xs">
              <div className="flex gap-2.5 items-start">
                <div className="text-emerald-600 text-sm mt-0.5">🟢</div>
                <div>
                  <strong className="font-semibold text-emerald-950">Live REST Scraping &amp; Authentieke Resultaten:</strong> 
                  We hebben alle kunstmatige simulaties gestopt om absolute data-integriteit te garanderen. 
                  Voor <strong className="font-semibold text-emerald-900 border-b border-emerald-300">overheidzzp.nl</strong> scrapen we live vacatures rechtstreeks via hun WordPress REST API op de server. 
                  U kunt deze bron hierboven selecteren om de opdrachten in real-time binnen te halen en te matchen met uw CV!
                  <span className="block mt-1.5 text-slate-600">
                    Voor traditionele, afgeschermde vacaturebanken (zoals Indeed, Werk.nl of LinkedIn) kunt u brede filters gebruiken. Klik op een vacature en kies <strong>&quot;Visit Vacancy&quot;</strong> om dat platform direct te openen met geoptimaliseerde trefwoorden.
                  </span>
                </div>
              </div>
            </div>


            {/* Results Title count */}
            <div className="flex select-none items-center justify-between text-xs text-slate-500 border-b border-slate-200 pb-2">
              <span className="font-mono">
                Found <span className="font-bold text-slate-900">{displayedJobs.length}</span> positions matching parameters 
              </span>
              <span>Showing: {selectedTypes.map(t => getContractName(t)).join(" + ") || "None"}</span>
            </div>

            {/* Loading Indicator */}
            {loading ? (
              <div className="bg-white border border-slate-200 rounded-2xl p-16 text-center shadow-sm">
                <div className="inline-block relative">
                  <div className="h-10 w-10 border-4 border-indigo-200/50 border-t-indigo-600 rounded-full animate-spin"></div>
                </div>
                <h4 className="font-semibold text-slate-900 font-display mt-4">Analysing Vacancy Layouts...</h4>
                <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                  Gemini matches the candidate's skills, seniority capabilities, and logs key functional gaps.
                </p>
              </div>
            ) : displayedJobs.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center shadow-sm">
                <Briefcase className="h-12 w-12 text-slate-300 mx-auto mb-3" />
                <h4 className="font-bold text-slate-900 font-display text-base">No Matching Vacancies Found</h4>
                <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                  No vacancies currently match the chosen appointment types or commute parameters from Almere. Try checking other appointment styles, extending the distance, or clearing the search query keyword.
                </p>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  <button 
                    onClick={() => { setSelectedTypes(["secondment", "freelance", "permanent"]); }}
                    className="text-xs text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg font-medium transition-colors"
                  >
                    Select All Types
                  </button>
                  <button 
                    onClick={() => { setMaxDistance("any"); }}
                    className="text-xs text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg font-medium transition-colors"
                  >
                    Remove Commute Limit
                  </button>
                </div>
              </div>
            ) : (
              // Job match cards listing
              <div className="space-y-4">
                <AnimatePresence mode="popLayout">
                  {displayedJobs.map((job) => {
                    const ratingStyle = getRatingStyle(job.match.rating);
                    const isExpanded = expandedJobIds.includes(job.id);
                    
                    return (
                      <motion.div
                        layoutId={job.id}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                        key={job.id}
                        className={`bg-white border hover:border-slate-300 rounded-2xl p-5 hover:shadow-md transition-all duration-200 ${
                          isExpanded ? "ring-1 ring-indigo-300 border-indigo-200 bg-indigo-50/5" : "border-slate-200"
                        }`}
                      >
                        {/* Upper Section */}
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-3 mb-3 border-b border-slate-100">
                          
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-[10px] font-bold tracking-widest text-slate-400 font-mono flex items-center gap-1">
                                <Building2 className="h-3 w-3" />
                                {job.company}
                              </span>
                              <span className="text-slate-300">•</span>
                              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 capitalize font-medium">
                                {getContractName(job.type)}
                              </span>
                              {job.source && (
                                <>
                                  <span className="text-slate-300">•</span>
                                  <span className="text-[10px] font-bold font-mono px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100/40 flex items-center gap-1">
                                    <Globe className="h-2.5 w-2.5 text-indigo-500" />
                                    {job.source}
                                  </span>
                                </>
                              )}
                              {job.id.includes("overheidzzp") && (
                                <>
                                  <span className="text-slate-300">•</span>
                                  <span className="text-[10px] font-bold font-sans px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1">
                                    🟢 Live Gescraped
                                  </span>
                                </>
                              )}
                            </div>
                            <h3 className="text-base font-bold text-slate-900 font-display">
                              {job.title}
                            </h3>
                            
                            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 font-medium">
                              <span className="flex items-center gap-1">
                                <MapPin className="h-3.5 w-3.5 text-indigo-600" />
                                {job.city} ({job.distance} km from Almere)
                              </span>
                              <span className="font-mono text-slate-800 font-bold bg-slate-50 px-2 py-0.5 rounded border border-slate-100">
                                {job.rate}
                              </span>
                            </div>
                          </div>

                          {/* Fit rating metric badge */}
                          <div className="flex sm:flex-col items-end gap-2 shrink-0">
                            {/* Match score bar */}
                            <div className="text-right">
                              <div className="text-xs text-slate-500 font-medium">Match Fit Score</div>
                              <div className="text-lg font-black text-slate-900 font-mono">{job.match.matchPercentage}%</div>
                            </div>
                            
                            {/* Custom classification badge */}
                            <span 
                              className={`text-xs px-2.5 py-1 rounded-xl font-bold border shrink-0 ${ratingStyle.bg}`}
                              title={ratingStyle.desc}
                            >
                              {job.match.rating}
                            </span>
                          </div>

                        </div>

                        {/* Mid Section: Short vacancy description snippets */}
                        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-sans mb-4">
                          {job.description}
                        </p>

                        {/* Technologies Tags strip */}
                        <div className="flex flex-wrap items-center gap-1.5 mb-4">
                          <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400 font-mono mr-1">Stack:</span>
                          {job.requirements.map((req, i) => {
                            const isMatch = (resume.skills || []).some(s => s.toLowerCase().includes(req.toLowerCase()) || req.toLowerCase().includes(s.toLowerCase()));
                            return (
                              <span 
                                key={i}
                                className={`text-[10px] font-mono px-2 py-0.5 rounded ${
                                  isMatch 
                                    ? "bg-emerald-50 text-emerald-700 border border-emerald-100 font-medium" 
                                    : "bg-slate-100 text-slate-500 font-normal"
                                }`}
                              >
                                {req} {isMatch ? "✓" : ""}
                              </span>
                            );
                          })}
                        </div>

                        {/* Actions & Fit Analysis toggles */}
                        <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
                          <button
                            onClick={() => toggleJobExpand(job.id)}
                            className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold flex items-center gap-1 text-left"
                          >
                            <span>{isExpanded ? "Collapse Fit Details" : "Review Gap Fit Details"}</span>
                            {isExpanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                          </button>

                          <div className="flex items-center gap-2">
                            <a 
                              href={job.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 hover:border-slate-300 font-semibold text-xs px-3.5 py-1.5 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer"
                            >
                              <span>Visit Vacancy</span>
                              <ExternalLink className="h-3.5 w-3.5 text-slate-500" />
                            </a>

                            <button 
                              onClick={() => setSelectedJob(job)}
                              className="bg-slate-900 hover:bg-indigo-600 text-white font-medium text-xs px-3.5 py-1.5 rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
                            >
                              <span>Study Alignment</span>
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* Expandable Gap & Analysis report card */}
                        <AnimatePresence>
                          {isExpanded && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.2 }}
                              className="overflow-hidden"
                            >
                              <div className="bg-slate-50 border border-slate-200/55 rounded-xl p-4 mt-4 space-y-3.5">
                                
                                <div>
                                  <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 font-mono block mb-1">
                                    Strategic Rating Explanation
                                  </span>
                                  <p className="text-xs text-slate-700 leading-relaxed italic bg-white p-2.5 rounded-lg border border-slate-100">
                                    "{job.match.explanation}"
                                  </p>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                  {/* What matches */}
                                  <div className="space-y-1.5">
                                    <div className="flex items-center gap-1 text-[10px] font-bold tracking-wider uppercase text-emerald-800">
                                      <CheckCircle className="h-3.5 w-3.5 text-emerald-600" />
                                      <span>Core Skill Matches</span>
                                    </div>
                                    <div className="flex flex-wrap gap-1">
                                      {job.match.keyMatches.map((m, i) => (
                                        <span key={i} className="text-[10px] font-mono bg-emerald-100/60 text-emerald-800 px-2 py-0.5 rounded font-medium">
                                          {m}
                                        </span>
                                      ))}
                                      {job.match.keyMatches.length === 0 && (
                                        <span className="text-[10px] text-slate-400">No major identified keyword overlap.</span>
                                      )}
                                    </div>
                                  </div>

                                  {/* What's missing */}
                                  <div className="space-y-1.5">
                                    <div className="flex items-center gap-1 text-[10px] font-bold tracking-wider uppercase text-slate-600">
                                      <Target className="h-3.5 w-3.5 text-indigo-500" />
                                      <span>Identified Growth Gaps</span>
                                    </div>
                                    <div className="flex flex-wrap gap-1">
                                      {job.match.keyGaps.map((g, i) => (
                                        <span key={i} className="text-[10px] font-mono bg-indigo-100/60 text-indigo-800 px-2 py-0.5 rounded font-medium">
                                          {g}
                                        </span>
                                      ))}
                                      {job.match.keyGaps.length === 0 && (
                                        <span className="text-[10px] text-emerald-800 font-medium">No notable skills missing! Fully qualified.</span>
                                      )}
                                    </div>
                                  </div>

                                </div>

                                <div className="p-2 bg-indigo-50/50 rounded flex items-start gap-2 border border-indigo-100/50 text-[10px] leading-snug">
                                  <Info className="h-3 w-3 text-indigo-600 mt-0.5 shrink-0" />
                                  <p className="text-slate-600 italic">
                                    <strong>Career Fit Assessment:</strong> {
                                      job.match.rating === "Above Level" 
                                        ? "This role presents a fantastic stepping stone to grow. Focus on acquiring listed growth gaps." 
                                        : job.match.rating === "On Par"
                                        ? "You can step into this role on day one with high confidence. Matches your direct tool alignment."
                                        : "This role would be comfortable but is styled below your core senior test engineering capabilities."
                                    }
                                  </p>
                                </div>

                                {job.id.includes("overheidzzp") && (
                                  <div className="p-2.5 bg-emerald-50/60 rounded-xl flex items-start gap-2 border border-emerald-200/60 text-[10px] leading-snug">
                                    <Sparkles className="h-3.5 w-3.5 text-emerald-600 mt-0.5 shrink-0" />
                                    <p className="text-emerald-950 font-medium">
                                      <strong>Gescrapete Opdracht:</strong> Dit is een authentieke opdracht die rechtstreeks via de WordPress REST-API van <strong>overheidzzp.nl</strong> is geladen. Klik op <strong>&quot;Visit Vacancy&quot;</strong> om de originele pagina te openen.
                                    </p>
                                  </div>
                                )}

                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>

                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            )}

          </div>

        </div>

      </main>

      {/* FOOTER */}
      <footer className="mt-14 border-t border-slate-200 bg-white py-6">
        <div className="max-w-7xl mx-auto px-4 text-center text-xs text-slate-400 font-mono space-y-1.5">
          <p>Resume Job Matcher © 2026. Custom fitted evaluation based in Almere, Netherlands.</p>
          <p className="text-[10px] text-slate-400">Using the official @google/genai module with gemini-3.5-flash for analysis on the server side.</p>
        </div>
      </footer>

      {/* MODAL / DIALOG: CV Upload / Paste Text */}
      <AnimatePresence>
        {showUploadModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white border border-slate-200 rounded-3xl p-6 shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto space-y-4"
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-indigo-600" />
                  <h3 className="text-lg font-bold text-slate-900 font-display">Provide Your Custom Resume</h3>
                </div>
                <button 
                  onClick={() => setShowUploadModal(false)}
                  className="hover:bg-slate-100 p-1.5 rounded-lg text-slate-400 hover:text-slate-700"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-3.5 text-xs">
                
                {/* File input upload */}
                <div className="space-y-1">
                  <span className="font-semibold text-slate-600 block">Option A: Upload Text File (.txt, .json)</span>
                  <div className="border-2 border-dashed border-slate-200 rounded-2xl p-4 text-center bg-slate-50 hover:bg-indigo-50/10 transition-colors">
                    <input 
                      type="file" 
                      id="cv-file-picker"
                      accept=".txt,.json,.md"
                      onChange={handleFileUpload}
                      className="hidden" 
                    />
                    <label htmlFor="cv-file-picker" className="cursor-pointer space-y-1 text-slate-500 block">
                      <Upload className="h-7 w-7 mx-auto text-slate-400" />
                      <p className="text-xs font-semibold text-indigo-600">Click to select files (or drag/drop here)</p>
                      <p className="text-[10px] text-slate-400">ASCII plain text format only</p>
                    </label>
                  </div>
                </div>

                {/* Text area paste */}
                <div className="space-y-1">
                  <span className="font-semibold text-slate-600 block">Option B: Paste CV Text (Plain Text / OCR Output)</span>
                  <textarea
                    rows={8}
                    className="w-full font-sans border border-slate-200 rounded-2xl p-3 text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    placeholder="Paste parsed OCR text or plain text curriculum vitae here..."
                    value={customFileText}
                    onChange={(e) => setCustomFileText(e.target.value)}
                  ></textarea>
                </div>

              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                <button
                  onClick={() => {
                    setCustomFileText(DEFAULT_MARTIJN_RESUME_TEXT);
                  }}
                  className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold"
                >
                  Insert Martijn's Dutch Resume Template
                </button>
                
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setShowUploadModal(false)}
                    className="px-4 py-2 border border-slate-200 text-slate-700 rounded-xl hover:bg-slate-50 text-xs font-medium cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleParseCustomResume}
                    disabled={parsing}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-xl text-xs font-bold shadow-md shadow-indigo-100 flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                  >
                    {parsing ? (
                      <>
                        <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                        <span>Structuring CV...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>Parse & Search Positions</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL: Single Vacancy Paste & Alignment */}
      <AnimatePresence>
        {showPasteJobModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white border border-slate-200 rounded-3xl p-6 shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto space-y-4"
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-emerald-600" />
                  <h3 className="text-lg font-bold text-slate-900 font-display">Vacature Kopieer-Plak Tool</h3>
                </div>
                <button 
                  onClick={() => setShowPasteJobModal(false)}
                  className="hover:bg-slate-100 p-1.5 rounded-lg text-slate-400 hover:text-slate-700"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <p className="text-xs text-slate-500 leading-relaxed">
                Heeft u een geweldige vacature gevonden op Indeed, Werk.nl, Nationale Vacaturebank of WerkenbijDefensie? 
                Kopieer de hele vacaturetekst (of de cruciale onderdelen) en plak deze hierboven. Onze Gemini AI splitst direct 
                de rollentaken, schat de contractvorm en salarisreikwijdte, berekent de exacte matchingsscore met uw geüploade CV, 
                en legt eventuele kennishiaten bloot!
              </p>

              {/* Presets / Voorbeelden */}
              <div className="bg-indigo-50/50 rounded-2xl p-4 space-y-2 border border-indigo-100/50 text-xs">
                <span className="text-[10px] uppercase font-bold tracking-wider text-indigo-700 block font-display">Of start direct met werkende voorbeelden:</span>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setPastedJobText("Sogeti is op zoek naar een Test Automation Specialist! Als Test Automation Specialist help jij onze klanten bij het automatiseren van hun testprocessen. Je ontwerpt, bouwt en onderhoudt geautomatiseerde testgevallen met behulp van moderne pipelines en tools zoals Cypress, Playwright, Selenium en Java. Je bent onderdeel van een DevOps-team en zorgt voor optimale codekwaliteit en stabiliteit.");
                      setPastedJobUrl("https://www.google.com/search?q=site:werkenbijsogeti.nl/vacatures+%22Test+Automation%22");
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-indigo-50 hover:text-indigo-800 rounded-xl border border-slate-200 hover:border-indigo-200 transition-colors text-[11px] text-slate-700 font-medium cursor-pointer"
                  >
                    🚀 Laad Sogeti (Test Automation Specialist)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPastedJobText("Wil jij bijdragen aan de stabiliteit van de Nederlandse digitale overheid? De Belastingdienst zoekt een QA Lead. Je adviseert over teststrategieën, configureert CI/CD pipelines in Azure DevOps en voert kwaliteitscontroles uit op complexe databaseverwijzingen en web-systemen. Kennis van Cypress, Playwright en Agile werken is een pre.");
                      setPastedJobUrl("https://www.google.com/search?q=site:werken.belastingdienst.nl/vacatures+%22QA+Lead%22");
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-indigo-50 hover:text-indigo-800 rounded-xl border border-slate-200 hover:border-indigo-200 transition-colors text-[11px] text-slate-700 font-medium cursor-pointer"
                  >
                    🏢 Laad Belastingdienst (QA Lead)
                  </button>
                </div>
              </div>

              <div className="space-y-4 text-xs">
                {/* Text area paste */}
                <div className="space-y-1.5">
                  <label className="font-semibold text-slate-700 block">Plak Vacaturetekst hier (verplicht):</label>
                  <textarea
                    rows={10}
                    className="w-full font-sans border border-slate-200 rounded-2xl p-3.5 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-slate-50/50"
                    placeholder="Plak hier de vacaturetitel en omschrijving van de website..."
                    value={pastedJobText}
                    onChange={(e) => setPastedJobText(e.target.value)}
                  ></textarea>
                </div>

                {/* Optional URL */}
                <div className="space-y-1.5">
                  <label className="font-semibold text-slate-700 block">Oorspronkelijke Vacature Link / URL (optioneel):</label>
                  <input
                    type="url"
                    placeholder="https://www.indeed.nl/viewjob?jk=..."
                    value={pastedJobUrl}
                    onChange={(e) => setPastedJobUrl(e.target.value)}
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end pt-3 border-t border-slate-100 gap-2">
                <button
                  type="button"
                  onClick={() => setShowPasteJobModal(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-700 rounded-xl hover:bg-slate-50 text-xs font-medium cursor-pointer"
                >
                  Annuleren
                </button>
                <button
                  type="button"
                  onClick={handleAlignRawJob}
                  disabled={aligningPastedJob}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2 rounded-xl text-xs font-bold shadow-md shadow-emerald-100 flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                >
                  {aligningPastedJob ? (
                    <>
                      <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                      <span>Analyseren & Uitlijnen...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>Matchscore Berekenen</span>
                    </>
                  )}
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* DEEP DRILLDOWN INFO DRAWER (SELECTED VACANCY DETAIL) */}
      <AnimatePresence>
        {selectedJob && (
          <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/50 backdrop-blur-sm">
            {/* Click backdrop to close */}
            <div className="absolute inset-0" onClick={() => setSelectedJob(null)} />

            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "tween", duration: 0.3 }}
              className="relative bg-white border-l border-slate-200 max-w-lg w-full h-full shadow-2xl flex flex-col z-10"
            >
              {/* Drawer Scroll Container */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                
                {/* Header info */}
                <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
                  <div className="space-y-1">
                    <span className="text-[10px] font-mono uppercase bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
                      {getContractName(selectedJob.type)}
                    </span>
                    <h3 className="text-lg font-bold text-slate-900 font-display mt-1">
                      {selectedJob.title}
                    </h3>
                    <p className="text-xs text-indigo-700 font-semibold">{selectedJob.company}</p>
                  </div>
                  <button 
                    onClick={() => setSelectedJob(null)}
                    className="hover:bg-slate-150 p-2 rounded-xl text-slate-400 hover:text-slate-700 shrink-0"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {/* Rating Fit Panel */}
                <div className="bg-slate-50 border border-slate-150 rounded-2xl p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500">Match Fit Suitability</span>
                    <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold border ${getRatingStyle(selectedJob.match.rating).bg}`}>
                      {selectedJob.match.rating}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all duration-500 ${getRatingStyle(selectedJob.match.rating).fill}`}
                        style={{ width: `${selectedJob.match.matchPercentage}%` }}
                      ></div>
                    </div>
                    <span className="text-sm font-bold text-slate-800 font-mono shrink-0">{selectedJob.match.matchPercentage}%</span>
                  </div>

                  <div className="text-xs text-slate-600 leading-relaxed font-sans italic bg-white p-2.5 rounded-lg border border-slate-100 mt-1">
                    "{selectedJob.match.explanation}"
                  </div>
                </div>

                {/* Details list */}
                <div className="space-y-4 text-xs select-text">
                  <div>
                    <span className="text-slate-400 font-medium font-mono uppercase block mb-1">Vacancy Location & Commute</span>
                    <p className="text-slate-800 font-bold flex items-center gap-1.5">
                      <MapPin className="h-4 w-4 text-indigo-600" />
                      {selectedJob.city}, Netherlands — (~{selectedJob.distance} km from Almere center)
                    </p>
                  </div>

                  <div>
                    <span className="text-slate-400 font-medium font-mono uppercase block mb-1">Contract Remuneration</span>
                    <p className="text-slate-800 font-bold">{selectedJob.rate}</p>
                  </div>

                  <div>
                    <span className="text-slate-400 font-medium font-mono uppercase block mb-1.5">Roles & Responsibilities</span>
                    <p className="text-slate-600 leading-relaxed font-sans bg-slate-50 p-3 rounded-xl border border-slate-100">
                      {selectedJob.description}
                    </p>
                  </div>

                  {/* Requirements and Matching */}
                  <div>
                    <span className="text-slate-400 font-medium font-mono uppercase block mb-1.5">Required Stack & Keyword Alignment</span>
                    <div className="space-y-1.5">
                      {selectedJob.requirements.map((req, i) => {
                        const isMatch = (resume.skills || []).some(s => s.toLowerCase().includes(req.toLowerCase()) || req.toLowerCase().includes(s.toLowerCase()));
                        return (
                          <div key={i} className="flex items-center justify-between p-2 rounded border border-slate-100 bg-slate-50/50">
                            <span className="font-semibold text-slate-700">{req}</span>
                            <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold font-mono ${
                              isMatch ? "bg-emerald-50 text-emerald-800" : "bg-slate-150 text-slate-400"
                            }`}>
                              {isMatch ? "Matched ✓" : "Gap Missing"}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Deep Grow advice summary */}
                  <div className="space-y-2">
                    <span className="text-slate-400 font-medium font-mono uppercase block">Growth & Placement Advice</span>
                    <div className="p-3 bg-indigo-50 border border-indigo-100 rounded-xl space-y-2 text-slate-700">
                      <p className="leading-relaxed">
                        {selectedJob.match.rating === "Above Level" && (
                          <strong>To grow into this role successfully:</strong>
                        )}
                        {selectedJob.match.rating === "On Par" && (
                          <strong>To excel in this par-level fit:</strong>
                        )}
                        {selectedJob.match.rating === "Below Level" && (
                          <strong>Career Placement perspective:</strong>
                        )}
                      </p>
                      <p className="leading-relaxed">
                        {selectedJob.match.rating === "Above Level"
                          ? "This vacancy requires advanced QA oversight and leadership strategies. To bridge the gap, highlight previous strategic assignments (like police migrations or NVWA architecture quality metrics). It is an files-approved path to shift towards higher architectural/lead status."
                          : selectedJob.match.rating === "On Par"
                          ? "Your skillset is absolutely solid here. Playwright or Robot Framework skills will carry you immediately. Prepare custom showcase reports on Test Case structuring and sessions optimizations from previous projects to ace the placement interview."
                          : "This placement is too junior and probably comfortable. It serves as a good buffer vacancy option if you need immediate fast placement, but it does not expand your talent capabilities."}
                      </p>
                    </div>
                  </div>

                </div>

              </div>

              {/* Action Apply drawer footer */}
              <div className="p-4 border-t border-slate-200 bg-slate-50 flex flex-col gap-3">
                <div className="text-[10px] text-slate-500 bg-slate-100 p-2.5 rounded-xl border border-slate-200/50 leading-relaxed">
                  💡 <strong>Tip:</strong> Deze match is gegenereerd ter vergelijking met uw CV. Klikt u hieronder op <em>Visit Vacancy Website</em>, dan sturen we u door naar een <strong>live geoptimaliseerde realtime-zoekopdracht</strong> op {selectedJob.source} voor momenteel actieve vacatures! Wilt u een specifieke vacaturetekst die u online heeft gevonden matchen? Gebruik dan de knop <strong>&quot;Plak Vacature &amp; Stem Direct Af&quot;</strong>.
                </div>
                <div className="flex items-center gap-3 w-full">
                  <a 
                    href={selectedJob.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 font-bold py-2.5 rounded-xl text-center text-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <span>Visit Vacancy Website</span>
                    <ExternalLink className="h-3.5 w-3.5 text-slate-500" />
                  </a>
                  <button 
                    onClick={() => {
                      alert(`Intermediary Secondment/Freelance placement matched! Simulated application sent to placement agents regarding CV: ${resume.name}.`);
                      setSelectedJob(null);
                    }}
                    className="flex-1 bg-slate-950 hover:bg-indigo-600 text-white font-bold py-2.5 rounded-xl text-center text-xs transition-colors cursor-pointer"
                  >
                    Simulate Pitch
                  </button>
                </div>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}

