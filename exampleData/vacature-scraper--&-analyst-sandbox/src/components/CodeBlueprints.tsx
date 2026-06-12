import React, { useState } from "react";
import { Copy, Check, Terminal, FileCode, Cpu, ShieldAlert, Globe, Server } from "lucide-react";

interface CodeBlueprintsProps {
  currentUrl: string;
}

export default function CodeBlueprints({ currentUrl }: CodeBlueprintsProps) {
  const [selectedLanguage, setSelectedLanguage] = useState<"javascript" | "python">("javascript");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Safe normalize URL helper
  const cleanUrl = currentUrl === "mock-open" 
    ? "http://localhost:3000/api/mock-site/open" 
    : currentUrl === "mock-secured"
    ? "http://localhost:3000/api/mock-site/secured"
    : currentUrl;

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // --- 1. API HIJACKING BLUEPRINTS ---
  const apiHijackJs = `/**
 * Methode 1: API Endpoint Hijacking (JavaScript - Node.JS)
 * Haalt data rechtstreeks op uit de JSON-bron die de frontend laadt.
 */
import fetch from 'node-fetch';

async function fetchDirectApi() {
  // TIP: Vervang deze URL door de asynchrone API URL die je hebt gevonden in de Chrome DevTools Netwerk-tab!
  const targetApiUrl = "${cleanUrl}"; 

  console.log("🚀 Bezig met direct bevragen van API-endpoint...");

  try {
    const response = await fetch(targetApiUrl, {
      method: "GET",
      headers: {
        "Accept": "application/json, text/plain, */*",
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/122.0.0.0 Safari/537.36",
        "Referer": "https://www.overheidzzp.nl/" // Vaak verplicht om referer te spoofen
      }
    });

    if (!response.ok) {
      throw new Error(\`HTTP statusfout: \${response.status}\`);
    }

    const data = await response.json();
    console.log("✅ API data succesvol binnengehaald!");
    console.log(\`Aantal vacatures gevonden: \${data.jobs ? data.jobs.length : 'Zie JSON object'}\`);
    
    // Verwerk vacatures
    console.log(JSON.stringify(data, null, 2).slice(0, 1000) + "\\n...[meer data]");
  } catch (error) {
    console.error("❌ API Fetch mislukt:", error.message);
  }
}

fetchDirectApi();`;

  const apiHijackPy = `# Methode 1: API Endpoint Hijacking (Python)
# Haalt data rechtstreeks op uit de JSON-bron via de requests module.
import requests
import json

def fetch_direct_api():
    # TIP: Vervang deze URL door de asynchrone API URL uit de DevTools Netwerk-tab!
    target_api_url = "${cleanUrl}"
    
    headers = {
        "Accept": "application/json, text/plain, */*",
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
        "Referer": "https://www.overheidzzp.nl/"
    }
    
    print("🚀 Bezig met direct bevragen van API-endpoint via Python...")
    try:
        response = requests.get(target_api_url, headers=headers, timeout=10)
        response.raise_for_status()
        
        # Converteer direct naar dict
        data = response.json()
        print("✅ API data succesvol binnengehaald!")
        print(f"Grootte van ontvangen payload: {len(response.text)} karakters")
        
        # Print een nette preview
        print(json.dumps(data, indent=2)[:800] + "\\n...[inkorting]")
    except Exception as e:
        print(f"❌ API Hijacking mislukt: {e}")

if __name__ == "__main__":
    fetch_direct_api()`;

  // --- 2. EVASIVE HEADERS BLUEPRINTS ---
  const evasiveHeadersJs = `/**
 * Methode 2: Evasieve Browser Footprinting (JavaScript - Node.JS Axios)
 * Vermijdt standaard HTTP identifiers en emuleert een realistische Chrome browser-omgeving.
 */
import axios from 'axios';

async function fetchStealthHeaders() {
  const targetUrl = "${cleanUrl}";

  console.log("🕵️ Starten van stealth-verzoek met human-like headers...");

  try {
    const response = await axios.get(targetUrl, {
      timeout: 8000,
      headers: {
        // High reputation Chromium User-Agent
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
        
        // Client Hints waarmee moderne WAF filters controleren
        'sec-ch-ua': '"Chromium";v="122", "Not(A:Brand";v="24", "Google Chrome";v="122"',
        'sec-ch-ua-mobile': '?0',
        'sec-ch-ua-platform': '"Windows"',
        
        // HTTP-negotiation headers
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
        'Accept-Language': 'nl-NL,nl;q=0.9,en-US;q=0.8,en;q=0.7',
        'Accept-Encoding': 'gzip, deflate, br',
        
        // Navigatie-indicatoren waarmee Cloudflare geverifieerd wordt
        'Sec-Fetch-Dest': 'document',
        'Sec-Fetch-Mode': 'navigate',
        'Sec-Fetch-Site': 'none',
        'Sec-Fetch-User': '?1',
        'Upgrade-Insecure-Requests': '1',
        
        // Voorkom standaard caching-detectie
        'Cache-Control': 'max-age=0'
      }
    });

    console.log(\`✅ Verzoek gelukt met status: \${response.status}\`);
    console.log(\`Grootte van de HTML body: \${response.data.length} bytes\`);
  } catch (error) {
    if (error.response) {
      console.error(\`❌ Geblokkeerd door server! Statuscode: \${error.response.status}\`);
      console.error("Mogelijk is de security filter actief of is het IP-adres geblokkeerd.");
    } else {
      console.error("❌ Systeemfout:", error.message);
    }
  }
}

fetchStealthHeaders();`;

  const evasiveHeadersPy = `# Methode 2: Evasieve Browser Footprinting (Python Requests)
# Emuleert Chrome headers om basis WAF filters en bot-blockers te passeren.
import requests

def fetch_stealth_headers():
    target_url = "${cleanUrl}"
    
    # Een zorgvuldig samengestelde set headers om de browser te spoofen
    headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
        "accept-language": "nl-NL,nl;q=0.9,en-US;q=0.8,en;q=0.7",
        "accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8",
        "sec-ch-ua": '"Chromium";v="122", "Not(A:Brand";v="24", "Google Chrome";v="122"',
        "sec-ch-ua-mobile": "?0",
        "sec-ch-ua-platform": '"Windows"',
        "sec-fetch-dest": "document",
        "sec-fetch-mode": "navigate",
        "sec-fetch-site": "none",
        "sec-fetch-user": "?1",
        "Upgrade-Insecure-Requests": "1"
    }

    print("🕵️ Starten van stealth-verzoek met Python requests...")
    try:
        session = requests.Session()
        # Gebruik van sessie behoudt eventuele WAF cookies voor opeenvolgende queries!
        response = session.get(target_url, headers=headers, timeout=10)
        
        print(f"✅ Respons ontvangen! Statuscode: {response.status_code}")
        print(f"Response lengte: {len(response.text)} karakters")
        
        if "challenge" in response.text.lower() or "cloudflare" in response.text.lower():
            print("⚠️ Waarschuwing: Cloudflare challenge gedetecteerd in paginacompilatie.")
    except Exception as e:
        print(f"❌ Verbinding mislukt: {e}")

if __name__ == "__main__":
    fetch_stealth_headers()`;

  // --- 3. ROTATING PROXY BLUEPRINTS ---
  const rotatingProxyJs = `/**
 * Methode 3: Roterende Residentiële Proxy's (JavaScript Node Axios)
 * Routeert het netwerkverkeer via legitieme consumenten-IP's om scraping te anonimiseren.
 */
import axios from 'axios';

async function fetchThroughResidentialProxy() {
  const targetUrl = "${cleanUrl}";

  // CONFIGURATIE VAN PROXY PROVIDER EN RESIDENTIËLE POORT
  // Vervang deze details door jouw proxy login credentials (bijv. BrightData, Webshare of Oxylabs)
  const proxyHost = "proxy.provider.com";
  const proxyPort = 8000;
  const username = "customer-username-zone-residential";
  const password = "my_secret_proxy_password";

  console.log("🔄 Verbinding tot stand brengen via residentiële proxy server...");

  try {
    const response = await axios.get(targetUrl, {
      timeout: 12000,
      // Integreren van de roterende proxy tunnel
      proxy: {
        host: proxyHost,
        port: proxyPort,
        auth: {
          username: username,
          password: password
        }
      },
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36'
      }
    });

    console.log(\`✅ Verzoek via roterend IP succesvol! Status: \${response.status}\`);
    console.log(\`Grootte van gedownloade vacaturelijst: \${response.data.length} karakters\`);
  } catch (error) {
    console.error("❌ Proxy verzoek mislukt. Oorzaak:", error.message);
  }
}

fetchThroughResidentialProxy();`;

  const rotatingProxyPy = `# Methode 3: Roterende Residentiële Proxy's (Python Requests)
# Routeert requests via wisselende thuis-IP's. Ideaal te combineren met VPN's.
import requests

def fetch_through_proxy():
    target_url = "${cleanUrl}"
    
    # Format: http://user:pass@host:port
    # Vul hier jouw specifieke roterende proxy credentials in
    proxy_url = "http://username-residential:my_password@proxy.provider.com:8000"
    
    proxies = {
        "http": proxy_url,
        "https": proxy_url
    }
    
    headers = {
        "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36"
    }

    print("🔄 Python request opzetten via residentiële proxy pool...")
    try:
        # Dit request krijgt bij elke aanroep een ander consumenten-IP toegewezen!
        response = requests.get(target_url, headers=headers, proxies=proxies, timeout=15)
        
        print(f"✅ Success! Statuscode: {response.status_code}")
        print(f"IP geanalyseerd door doelsite als uniek Nederlands huishouden.")
    except Exception as e:
        print(f"❌ Proxy routeringsfout: {e}")

if __name__ == "__main__":
    # Test lokaal of IP inderdaad wisselt via httpbin.org/ip
    fetch_through_proxy()`;

  // --- 4. PUPPETEER STEALTH BLUEPRINTS ---
  const puppeteerJs = `/**
 * Methode 4: Headless Browsers & JS Rendering (JavaScript Puppeteer + Stealth Plugin)
 * Dit is de ultieme methode. Start een échte Chromium browser, laadt javascript, 
 * lost Cloudflare tests automatisch op en simuleert menselijk gedrag.
 * 
 * Installatie-vereisten:
 * npm install puppeteer puppeteer-extra puppeteer-extra-plugin-stealth
 */
import puppeteer from 'puppeteer-extra';
import StealthPlugin from 'puppeteer-extra-plugin-stealth';

// Activeer de stealth-plugin om alle Chromium vingerprints en webdriver-indicatoren te verbergen!
puppeteer.use(StealthPlugin());

async function runStealthBrowser() {
  const targetUrl = "${cleanUrl}";
  
  console.log("👁️ Starten van gecamoufleerde Puppeteer Chromium browser...");
  
  const browser = await puppeteer.launch({
    headless: true, // Draai onzichtbaar op de achtergrond
    args: [
      '--no-sandbox', 
      '--disable-setuid-sandbox',
      '--window-size=1920,1080'
    ]
  });

  try {
    const page = await browser.newPage();
    
    // Stel realistische schermresolutie en taal in
    await page.setViewport({ width: 1440, height: 900 });
    await page.setExtraHTTPHeaders({ 'Accept-Language': 'nl-NL,nl;q=0.9' });

    console.log(\`🔗 Navigeren naar page: \${targetUrl}\`);
    
    // Wacht tot de pagina en alle javascript-puzzels geladen zijn
    await page.goto(targetUrl, { 
      waitUntil: 'networkidle2', // Wacht tot er geen netwerkverkeer meer is (bijv. na AJAX)
      timeout: 30000 
    });

    console.log("⌛ 3 seconden pauzeren om menselijke leesduur na te bootsen...");
    await new Promise(resolve => setTimeout(resolve, 3000));

    // Nu is de javascript gerenderd! Extraheer de vacatureteksten
    const htmlContent = await page.content();
    console.log(\`✅ Pagina succesvol gedecodeerd via browser! Lengte: \${htmlContent.length} tekens\`);
    
    // Maak een screenshot als debug bewijs dat we voorbij de blokkade zijn!
    await page.screenshot({ path: 'vacature_pagina_visueel.png' });
    console.log("📸 Screenshot opgeslagen als 'vacature_pagina_visueel.png'");

  } catch (err) {
    console.error("❌ Headless Browser mislukking:", err.message);
  } finally {
    await browser.close();
    console.log("⏹️ Browser gesloten.");
  }
}

runStealthBrowser();`;

  const puppeteerPy = `# Methode 4: Headless Browsers Python (Playwright + Stealth)
# Opent een verborgen Chromium browser om zware CAPTCHAs en hydratatie-frameworks te omzeilen.
# Installatie: pip install playwright && playwright install
import asyncio
from playwright.async_api import async_playwright

async def run_stealth_playwright():
    target_url = "${cleanUrl}"
    
    print("👁️ Configureren van stealth browser-omgeving...")
    async with async_playwright() as p:
        # Start Chromium met realistische afmetingen
        browser = await p.chromium.launch(
            headless=True,
            args=["--disable-blink-features=AutomationControlled"] # Maskeert WebDriver vlag!
        )
        
        # Gebruik een specifieke browser context met Nederlandse footprint
        context = await browser.new_context(
            user_agent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
            locale="nl-NL",
            viewport={"width": 1280, "height": 800}
        )
        
        page = await context.new_page()
        
        print(f"🔗 Navigeren naar: {target_url}")
        await page.goto(target_url, wait_until="load")
        
        # Wacht eventueel tot specifieke vacature elementen zichtbaar zijn in de DOM
        await page.wait_for_timeout(4000)
        
        content = await page.content()
        print(f"✅ HTML ingeladen na JavaScript runtime! HTML grootte: {len(content)} tekens")
        
        # Sla screenshot op voor verificatie
        await page.screenshot(path="playwright_vacatures.png")
        print("📸 Screenshot opgeslagen.")
        
        await browser.close()

if __name__ == "__main__":
    asyncio.run(run_stealth_playwright())`;

  return (
    <div className="space-y-6" id="code-blueprints-generator">
      
      {/* LANGUAGE SELECTOR */}
      <div className="flex items-center justify-between bg-slate-900 border border-slate-800 p-4 rounded-xl">
        <div>
          <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
            <FileCode size={16} className="text-blue-400" />
            Configurabele Code Opzet - Blauwdrukken
          </h3>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Volledig configureerbare scripts geïntegreerd met de momenteel gekozen URL ({currentUrl})
          </p>
        </div>
        
        <div className="flex bg-slate-950 p-1 border border-slate-800 rounded-lg">
          <button
            onClick={() => setSelectedLanguage("javascript")}
            className={`px-3 py-1 text-xs font-mono rounded transition-colors ${
              selectedLanguage === "javascript" 
                ? "bg-blue-600 text-white font-bold" 
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Node.JS (JS)
          </button>
          <button
            onClick={() => setSelectedLanguage("python")}
            className={`px-3 py-1 text-xs font-mono rounded transition-colors ${
              selectedLanguage === "python" 
                ? "bg-blue-600 text-white font-bold" 
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Python
          </button>
        </div>
      </div>

      {/* GRID OF 4 STRATEGIES */}
      <div className="grid grid-cols-1 gap-8">
        
        {/* BLUEPRINT 1: API ENDPOINT HIJACKING */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-sm">
          <div className="bg-slate-950 px-5 py-3 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold font-mono text-emerald-400">01</span>
              <h4 className="text-xs font-bold text-slate-200 font-sans">API Endpoint Hijacking (Directe JSON extractie)</h4>
            </div>
            <button
              onClick={() => handleCopy("hijack", selectedLanguage === "javascript" ? apiHijackJs : apiHijackPy)}
              className="text-[10px] font-mono hover:text-blue-400 text-slate-400 transition-colors flex items-center gap-1 bg-slate-900 px-2 py-1 rounded border border-slate-800"
            >
              {copiedId === "hijack" ? <Check size={11} className="text-emerald-400" /> : <Copy size={11} />}
              {copiedId === "hijack" ? "Gekopieerd!" : "Kopieer Code"}
            </button>
          </div>
          <div className="p-4 bg-slate-950/40 text-xs text-slate-450 border-b border-slate-800/60 leading-relaxed font-sans">
            <strong>Gebruiksdoel:</strong> Wanneer uit de Netwerktab blijkt dat de vacature-layout asynchroon een JSON REST-API laadt (zoals wordpress <code>/wp-json/wp/v2/posts</code> of een interne gateway). Dit levert 100% accurate database-data op, verbruikt nauwelijks data, en omzeilt zware HTML botchecks volledig.
          </div>
          <pre className="p-4 bg-slate-950 text-[11px] font-mono text-slate-300 overflow-x-auto max-h-72 custom-scrollbar">
            {selectedLanguage === "javascript" ? apiHijackJs : apiHijackPy}
          </pre>
        </div>

        {/* BLUEPRINT 2: EVASIVE HEADERS FOOTPRINTING */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-sm">
          <div className="bg-slate-950 px-5 py-3 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold font-mono text-amber-500">02</span>
              <h4 className="text-xs font-bold text-slate-200 font-sans">Evasieve Browser Headers &amp; Fingerprint Spoof</h4>
            </div>
            <button
              onClick={() => handleCopy("stealth", selectedLanguage === "javascript" ? evasiveHeadersJs : evasiveHeadersPy)}
              className="text-[10px] font-mono hover:text-blue-400 text-slate-400 transition-colors flex items-center gap-1 bg-slate-900 px-2 py-1 rounded border border-slate-800"
            >
              {copiedId === "stealth" ? <Check size={11} className="text-emerald-400" /> : <Copy size={11} />}
              {copiedId === "stealth" ? "Gekopieerd!" : "Kopieer Code"}
            </button>
          </div>
          <div className="p-4 bg-slate-950/40 text-xs text-slate-450 border-b border-slate-800/60 leading-relaxed font-sans">
            <strong>Gebruiksdoel:</strong> Voorziet het request van een realistische browser-handshake, compleet met sec-ch-ua headers. Dit maskeert dat de data wordt binnengehaald door een script-omgeving (zoals Python requests of Node axios), wat simpele firewall-blokkades direct voorkomt.
          </div>
          <pre className="p-4 bg-slate-950 text-[11px] font-mono text-slate-300 overflow-x-auto max-h-72 custom-scrollbar">
            {selectedLanguage === "javascript" ? evasiveHeadersJs : evasiveHeadersPy}
          </pre>
        </div>

        {/* BLUEPRINT 3: ROTATING PROXIES IP ROTATOR */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-sm">
          <div className="bg-slate-950 px-5 py-3 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold font-mono text-cyan-400">03</span>
              <h4 className="text-xs font-bold text-slate-200 font-sans">Roterende Residentiële Proxy &amp; VPN Tunneling</h4>
            </div>
            <button
              onClick={() => handleCopy("proxy", selectedLanguage === "javascript" ? rotatingProxyJs : rotatingProxyPy)}
              className="text-[10px] font-mono hover:text-blue-400 text-slate-400 transition-colors flex items-center gap-1 bg-slate-900 px-2 py-1 rounded border border-slate-800"
            >
              {copiedId === "proxy" ? <Check size={11} className="text-emerald-400" /> : <Copy size={11} />}
              {copiedId === "proxy" ? "Gekopieerd!" : "Kopieer Code"}
            </button>
          </div>
          <div className="p-4 bg-slate-950/40 text-xs text-slate-450 border-b border-slate-800/60 leading-relaxed font-sans">
            <strong>Gebruiksdoel:</strong> Voorkomt ip-blocking en rate-limits door verkeer te sturen over consumenten-routers. Essentieel als je honderden vacaturesites per dag indexeert, omdat het voorkomt dat de IP's van jouw cloud-servers (zoals Google Cloud Run of AWS ECS) gecategoriseerd worden als botnetwerk.
          </div>
          <pre className="p-4 bg-slate-950 text-[11px] font-mono text-slate-300 overflow-x-auto max-h-72 custom-scrollbar">
            {selectedLanguage === "javascript" ? rotatingProxyJs : rotatingProxyPy}
          </pre>
        </div>

        {/* BLUEPRINT 4: HEADLESS WEB BROWSING */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-sm">
          <div className="bg-slate-950 px-5 py-3 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold font-mono text-purple-400">04</span>
              <h4 className="text-xs font-bold text-slate-200 font-sans">Headless Stealth Browser (Puppeteer &amp; Playwright)</h4>
            </div>
            <button
              onClick={() => handleCopy("headless", selectedLanguage === "javascript" ? puppeteerJs : puppeteerPy)}
              className="text-[10px] font-mono hover:text-blue-400 text-slate-400 transition-colors flex items-center gap-1 bg-slate-900 px-2 py-1 rounded border border-slate-800"
            >
              {copiedId === "headless" ? <Check size={11} className="text-emerald-400" /> : <Copy size={11} />}
              {copiedId === "headless" ? "Gekopieerd!" : "Kopieer Code"}
            </button>
          </div>
          <div className="p-4 bg-slate-950/40 text-xs text-slate-450 border-b border-slate-800/60 leading-relaxed font-sans">
            <strong>Gebruiksdoel:</strong> Voor extreem beveiligde of modern gehydrateerde React/Angular single-page applicaties (SPA) die lege HTML versturen en pas bij JS-runtime de data presenteren. Lost tevens complexe browser puzzels en Cloudflare tokens op op de achtergrond.
          </div>
          <pre className="p-4 bg-slate-950 text-[11px] font-mono text-slate-300 overflow-x-auto max-h-72 custom-scrollbar">
            {selectedLanguage === "javascript" ? puppeteerJs : puppeteerPy}
          </pre>
        </div>

      </div>

    </div>
  );
}
