import React from "react";
import { Cpu, Globe, Key, ShieldAlert, Wifi, Terminal } from "lucide-react";

export default function EvasionGuide() {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 text-slate-300">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2.5 bg-blue-500/10 text-blue-400 rounded-lg">
          <Terminal size={22} />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-slate-100 font-sans tracking-tight">
            Scraping Handboek: Concepten & Omwegen
          </h2>
          <p className="text-xs text-slate-400 font-mono">
            Hoe professionele scrapers bot-beveiliging en WAFs omzeilen
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* API Hijacking */}
        <div className="bg-slate-950/60 p-5 rounded-lg border border-slate-800/60">
          <div className="flex items-center gap-2 mb-3 text-emerald-400">
            <Cpu size={18} />
            <h3 className="font-medium text-slate-100 font-sans">API Endpoint Hijacking (Directe API's)</h3>
          </div>
          <p className="text-sm text-slate-400 leading-relaxed">
            Jouw vriend heeft gelijk: HTML scrapen is traag en breekbaar. Moderne websites bouwen hun interface in React of Vue en laden de vacatures asynchroon op via <span className="text-slate-200 font-semibold font-mono text-xs bg-slate-800 px-1 py-0.5 rounded">JSON REST of GraphQL API's</span>.
          </p>
          <div className="mt-3 bg-slate-900/90 p-2 text-xs font-mono rounded text-slate-400 border border-slate-800">
            <p className="text-emerald-500 font-semibold">// Omweg opsporen:</p>
            1. Open Chrome DevTools &gt; Netwerk.<br />
            2. Filter op <span className="text-slate-100">Fetch/XHR</span>.<br />
            3. Laad de vacaturesite opnieuw.<br />
            4. Vind de pure JSON payload en kopieer het endpoint!
          </div>
        </div>

        {/* User Agents */}
        <div className="bg-slate-950/60 p-5 rounded-lg border border-slate-800/60">
          <div className="flex items-center gap-2 mb-3 text-amber-400">
            <Key size={18} />
            <h3 className="font-medium text-slate-100 font-sans">User-Agent & Browser Footprinting</h3>
          </div>
          <p className="text-sm text-slate-400 leading-relaxed">
            Standaard codebbibliotheken maken zich kenbaar met headers zoals <code className="text-amber-500 text-xs">node-fetch/2.0</code>. Web Application Firewalls (zoals Cloudflare of Datadome) blokkeren dit direct omdat ze zien dat het geen mens is.
          </p>
          <div className="mt-3 bg-slate-900/90 p-2 text-xs font-mono rounded text-slate-400 border border-slate-800">
            <p className="text-amber-500 font-semibold">// Oplossing:</p>
            Stuur realistische browserheaders mee (<span className="text-slate-100">User-Agent, Accept-Language, Sec-Ch-Ua</span>). Hiermee simuleer je de exacte vingerafdruk van een Windows of Mac Chrome browser, waardoor je direct door de simpele filters glipt.
          </div>
        </div>

        {/* Rotating Proxies */}
        <div className="bg-slate-950/60 p-5 rounded-lg border border-slate-800/60">
          <div className="flex items-center gap-2 mb-3 text-cyan-400">
            <Globe size={18} />
            <h3 className="font-medium text-slate-100 font-sans">Roterende Residentiële Proxy's (VPN)</h3>
          </div>
          <p className="text-sm text-slate-400 leading-relaxed">
            Websites houden IP-adressen bij. Wanneer een cloud-server (zoals AWS of GCP) honderden requests per minuut stuurt, wordt dit IP direct op een zwarte lijst gezet. Simpele consumenten-VPN's hebben vaak bekende datacenter IP's en falen eveneens.
          </p>
          <div className="mt-3 bg-slate-900/90 p-2 text-xs font-mono rounded text-slate-400 border border-slate-800">
            <p className="text-cyan-500 font-semibold">// Hoe professionals dit doen:</p>
            Ze huren een <span className="text-slate-100">Residential Proxy Service</span> in. Elk request wordt via een nieuw IP-adres van een echte thuisverbinding gestuurd (bijv. via Ziggo of KPN IP-reeksen). Hierdoor kan de site onmogelijk de hele proxy range blokkeren zonder echte gebruikers dwars te zitten.
          </div>
        </div>

        {/* Headless Browsers */}
        <div className="bg-slate-950/60 p-5 rounded-lg border border-slate-800/60">
          <div className="flex items-center gap-2 mb-3 text-purple-400">
            <ShieldAlert size={18} />
            <h3 className="font-medium text-slate-100 font-sans">Headless Browsers (Puppeteer / Playwright)</h3>
          </div>
          <p className="text-sm text-slate-400 leading-relaxed">
            Strenge WAFs (Cloudflare v5 Challenge) vereisen dat javascript-puzzels op de achtergrond worden opgelost. Een simpel HTTP GET script ontvangt dan alleen een "Checking your browser..." pagina en is kansloos.
          </p>
          <div className="mt-3 bg-slate-900/90 p-2 text-xs font-mono rounded text-slate-400 border border-slate-800">
            <p className="text-purple-500 font-semibold">// Ultieme zware geschut:</p>
            Gebruik <span className="text-slate-100">Puppeteer of Playwright</span> met de <code className="text-purple-400">stealth-plugin</code>. Er wordt een echte Chromium browser op de server gestart die HTML rendert, scripts uitvoert, cookies verzamelt en menselijke muisbewegingen simuleert om CAPTCHAs te omzeilen.
          </div>
        </div>
      </div>

      <div className="mt-6 border-t border-slate-800/80 pt-5 flex items-start gap-4 bg-slate-950/20 p-4 rounded-lg">
        <Wifi className="text-slate-400 flex-shrink-0" size={20} />
        <div>
          <h4 className="text-sm font-semibold text-slate-200">Testopstelling Richtlijnen & Ethische Code</h4>
          <p className="text-xs text-slate-400 mt-1 leading-relaxed">
            Als je zelf een vacature-aggregator bouwt, respecteer dan de <code className="text-slate-300">robots.txt</code> van websites. Gebruik desgewenst openbare sitemaps (<span className="font-mono text-slate-300">sitemap_vacatures.xml</span>) om links in bulk te vinden en zorg voor een flinke rate limit (max 1 request per seconde) om de servers van de werkgever niet te overbelasten.
          </p>
        </div>
      </div>
    </div>
  );
}
