import React, { useState } from "react";
import { Search, Shield, Filter, Database, FileCode } from "lucide-react";

interface HeaderListProps {
  headers: Record<string, string>;
}

export default function HeaderList({ headers }: HeaderListProps) {
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState<"all" | "security" | "caching" | "server">("all");

  const headerKeys = Object.keys(headers);
  if (headerKeys.length === 0) {
    return (
      <div className="text-center py-6 text-slate-500 font-mono text-xs">
        Geen headers beschikbaar voor weergave. Run een analyse.
      </div>
    );
  }

  // Categories helper
  const getHeaderCategory = (key: string): "security" | "caching" | "server" | "meta" => {
    const k = key.toLowerCase();
    if (
      k.includes("cf-") ||
      k.includes("cookie") ||
      k.includes("secure") ||
      k.includes("strict-") ||
      k.includes("x-xss") ||
      k.includes("content-security") ||
      k.includes("protection") ||
      k.includes("datadome") ||
      k.includes("captcha")
    ) {
      return "security";
    }
    if (k.includes("cache") || k.includes("expires") || k.includes("etag") || k.includes("pragma") || k.includes("age")) {
      return "caching";
    }
    if (k.includes("server") || k.includes("via") || k.includes("x-powered-by") || k.includes("x-asp") || k.includes("host")) {
      return "server";
    }
    return "meta";
  };

  const filtered = headerKeys.filter((key) => {
    const matchesSearch = key.toLowerCase().includes(search.toLowerCase()) || 
                          headers[key].toLowerCase().includes(search.toLowerCase());
    
    if (!matchesSearch) return false;

    const category = getHeaderCategory(key);
    if (filterType === "all") return true;
    return category === filterType;
  });

  return (
    <div className="bg-slate-950 border border-slate-800/80 rounded-lg p-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <span className="text-xs font-semibold text-slate-300 font-mono uppercase tracking-wide flex items-center gap-1.5 ">
          <Database size={13} className="text-slate-400" />
          HTTP Response Headers ({headerKeys.length})
        </span>

        {/* Filter type buttons */}
        <div className="flex gap-1.5 flex-wrap">
          <button
            onClick={() => setFilterType("all")}
            className={`text-xs px-2 py-1 rounded transition-colors ${
              filterType === "all" ? "bg-slate-800 text-white" : "text-slate-500 hover:text-slate-300"
            }`}
          >
            Alles
          </button>
          <button
            onClick={() => setFilterType("security")}
            className={`text-xs px-2 py-1 rounded flex items-center gap-1 transition-colors ${
              filterType === "security" ? "bg-amber-500/10 text-amber-400 border border-amber-500/20" : "text-slate-500 hover:text-slate-300"
            }`}
          >
            <Shield size={10} />
            Beveiliging / Bot
          </button>
          <button
            onClick={() => setFilterType("caching")}
            className={`text-xs px-2 py-1 rounded transition-colors ${
              filterType === "caching" ? "bg-blue-500/10 text-blue-400 border border-blue-500/20" : "text-slate-500 hover:text-slate-300"
            }`}
          >
            Caching
          </button>
          <button
            onClick={() => setFilterType("server")}
            className={`text-xs px-2 py-1 rounded transition-colors ${
              filterType === "server" ? "bg-purple-500/10 text-purple-400 border border-purple-500/20" : "text-slate-500 hover:text-slate-300"
            }`}
          >
            Server / Proxy
          </button>
        </div>
      </div>

      {/* Search inputs */}
      <div className="relative mb-3">
        <Search className="absolute left-2.5 top-2.5 text-slate-500" size={14} />
        <input
          type="text"
          placeholder="Filter headers op naam of waarde..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-8 pr-3 py-1.5 bg-slate-900 border border-slate-800 rounded text-xs text-slate-200 focus:outline-none focus:border-slate-700 font-mono"
        />
      </div>

      <div className="max-h-64 overflow-y-auto rounded border border-slate-900 custom-scrollbar">
        <table className="w-full text-left border-collapse text-xs font-mono">
          <thead>
            <tr className="bg-slate-900 text-slate-400 border-b border-slate-800">
              <th className="p-2 w-1/3 font-semibold">Header Naam</th>
              <th className="p-2 font-semibold">Header Waarde</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={2} className="p-4 text-center text-slate-600 italic bg-slate-950">
                  Geen resultaten gevonden voor deze filters.
                </td>
              </tr>
            ) : (
              filtered.map((key) => {
                const cat = getHeaderCategory(key);
                let rowBg = "hover:bg-slate-900/40";
                let keyStyle = "text-slate-300";
                
                if (cat === "security") {
                  rowBg = "bg-amber-500/5 hover:bg-amber-500/10";
                  keyStyle = "text-amber-400 font-medium";
                } else if (cat === "caching") {
                  rowBg = "bg-blue-500/5 hover:bg-blue-500/10";
                  keyStyle = "text-blue-400";
                } else if (cat === "server") {
                  rowBg = "bg-purple-500/5 hover:bg-purple-500/10";
                  keyStyle = "text-purple-400";
                }

                return (
                  <tr key={key} className={`border-b border-slate-900 ${rowBg} transition-colors`}>
                    <td className={`p-2 select-all align-top font-semibold ${keyStyle}`}>{key}</td>
                    <td className="p-2 select-all text-slate-400 break-all">{headers[key]}</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
