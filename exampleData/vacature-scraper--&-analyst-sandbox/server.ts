import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

// Initialize Gemini SDK if API key is provided
let ai: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY) {
  ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // === LOCAL MOCK SITES FOR INTERACTIVE SAFETY LABS ===
  
  // 1. Unprotected Mock Board
  app.get("/api/mock-site/open", (req, res) => {
    res.send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>SnelWerk - Openbare Vacatures</title>
        <meta charset="utf-8">
      </head>
      <body style="font-family: sans-serif; padding: 20px; background-color: #fafafa; color: #333;">
        <header style="border-bottom: 2px solid #ddd; padding-bottom: 10px; margin-bottom: 20px;">
          <h1>SnelWerk Recruitment</h1>
          <p>Laatst bijgewerkt: vandaag. <em>API-endpoint beschikbaar op /api/mock-site/open/api/jobs</em></p>
        </header>
        <main>
          <h2>Beschikbare Vacatures</h2>
          <div class="job-list">
            <article class="job-item" style="background: white; padding: 15px; border-radius: 6px; margin-bottom: 15px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
              <h3 class="job-title" style="color: #1d4ed8; margin-top:0;">Senior TypeScript Developer</h3>
              <p class="company">TechSparks BV</p>
              <p class="location">Utrecht (Hybride)</p>
              <p class="salary">Salaris: &euro; 4.500 - &euro; 5.800 pm</p>
              <div class="job-description">Wij zoeken een ervaren developer voor ons vernieuwde applicatieplatform. Kennis van Express en React vereist!</div>
            </article>

            <article class="job-item" style="background: white; padding: 15px; border-radius: 6px; margin-bottom: 15px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
              <h3 class="job-title" style="color: #1d4ed8; margin-top:0;">Data Engineer (ZZP)</h3>
              <p class="company">DataFlow Consult</p>
              <p class="location">Den Haag</p>
              <p class="salary">Tarief: &euro; 85 - &euro; 95 per uur</p>
              <div class="job-description">Als Data Engineer help je bij het structureren van data pipelines en scrapers van diverse bronnen binnen de overheid.</div>
            </article>

            <article class="job-item" style="background: white; padding: 15px; border-radius: 6px; margin-bottom: 15px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
              <h3 class="job-title" style="color: #1d4ed8; margin-top:0;">Web Scraper Specialisator</h3>
              <p class="company">Infomaniacs</p>
              <p class="location">Mogelijk op afstand</p>
              <p class="salary">Salaris: &euro; 3.800 - &euro; 4.800 pm</p>
              <div class="job-description">Ervaring met BeautifulSoup, Puppeteer en het herleiden van AJAX requests tot pure JSON-API's.</div>
            </article>
          </div>
        </main>
      </body>
      </html>
    `);
  });

  // 1b. Hidden JSON Endpoint for the open mock site
  app.get("/api/mock-site/open/api/jobs", (req, res) => {
    res.json({
      success: true,
      updated_at: new Date().toISOString(),
      source: "SnelWerk API System",
      jobs: [
        { id: 101, title: "Senior TypeScript Developer", company: "TechSparks BV", location: "Utrecht (Hybride)", salary: "4500-5800", type: "Vast" },
        { id: 102, title: "Data Engineer (ZZP)", company: "DataFlow Consult", location: "Den Haag", hourly_rate: "85-95", type: "Freelance" },
        { id: 103, title: "Web Scraper Specialisator", company: "Infomaniacs", location: "Mogelijk op afstand", salary: "3800-4800", type: "Vast" }
      ]
    });
  });

  // 2. Secured Mock Board (Simulates Cloudflare validation and User-Agent blocking)
  app.get("/api/mock-site/secured", (req, res) => {
    const userAgent = req.headers["user-agent"] || "";
    const hasSecCh = req.headers["sec-ch-ua"] || req.headers["accept-language"];
    const acceptsHtml = (req.headers["accept"] || "").includes("text/html");

    // Block standard automated client / node-fetch default agents
    const isAutomatedAgent = 
      userAgent.includes("node-fetch") || 
      userAgent.includes("axios") || 
      userAgent.includes("undici") || 
      userAgent.includes("curl") || 
      userAgent === "" || 
      userAgent.includes("got");

    if (isAutomatedAgent || !hasSecCh) {
      // Return beautiful fake Cloudflare bot blocker screen!
      return res.status(403).send(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Just a moment... Cloudflare challenge</title>
          <meta charset="utf-8">
          <style>
            body { font-family: -apple-system, sans-serif; background-color: #f7f9fa; color: #313b3d; padding: 40px; text-align: center; }
            .container { max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 8px; box-shadow: 0 4px 6px rgba(0,0,0,0.05); border-top: 5px solid #f6821f; }
            h1 { font-size: 24px; margin-bottom: 20px; display: flex; align-items: center; justify-content: center; gap: 10px; }
            .badge { background-color: #f6821f; color: white; padding: 4px 8px; font-size: 11px; border-radius: 4px; text-transform: uppercase; font-weight: bold; }
            p { font-size: 15px; margin-bottom: 40px; color: #596568; line-height: 1.6; }
            .spinner { width: 40px; height: 40px; border: 4px solid #f3f3f3; border-top: 4px solid #f6821f; border-radius: 50%; animation: spin 1s linear infinite; margin: 0 auto 30px ; }
            @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
            .footer { font-size: 12px; color: #9aa0a6; margin-top: 40px; border-top: 1px solid #e1e4e6; padding-top: 20px; }
          </style>
        </head>
        <body>
          <div class="container" id="cf-challenge">
            <h1><span class="badge">WAF Protection</span> Beveiligingscontrole</h1>
            <div class="spinner"></div>
            <p><strong>werkenbijbeveiligd.nl</strong> probeert de veiligheid van de verbinding te controleren. Een ogenblik geduld...</p>
            <div style="background-color: #fff3cd; border: 1px solid #ffeeba; color: #856404; padding: 12px; border-radius: 4px; font-size: 13px; text-align: left; margin-bottom: 20px;">
              <strong>Bot gedetecteerd!</strong> De aanvraag bevat geen geldige browser footprint. (Header <code>User-Agent</code> gedetecteerd als: <code>${userAgent}</code> en geen browser-specifieke <code>sec-ch-ua</code> of <code>Accept</code> headers).
            </div>
            <p style="font-size: 13px; color: #999;">Foutcode: HTTP-403 Forbidden. Cloudflare-vibe signature: CF-RAY: 8bf228af2d-AMS</p>
          </div>
          <div class="footer">Cloudflare Ray ID: 8bf228af2d-AMS &bull; Server IP: ::1 &bull; Performance & security by Cloudflare</div>
        </body>
        </html>
      `);
    }

    // Success response if headers look realistic
    res.send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>werkenbijbeveiligd.nl - Premium Jobs</title>
        <meta charset="utf-8">
      </head>
      <body style="font-family: system-ui, sans-serif; padding: 20px; background-color: #f4f6f9; color: #1e293b;">
        <div style="max-width: 800px; margin: 0 auto; background: white; padding: 30px; border-radius: 8px; box-shadow: 0 4px 6px rgba(0,0,0,0.05);">
          <div style="background-color: #d1fae5; color: #065f46; padding: 10px 15px; border-radius: 6px; font-size: 14px; margin-bottom: 20px; font-weight: 500;">
            ✓ Toegang goedgekeurd! Uw browser identificatie is geaccepteerd. (User-Agent: Chrome/Windows)
          </div>
          <h1 style="margin-top:0; color: #0f172a;">Werken Bij Beveiligd</h1>
          <p>U bent ingelogd als geverifieerde bezoeker.</p>
          <hr style="border:0; border-top: 1px solid #e2e8f0; margin: 20px 0;">
          <h2 style="font-size: 18px;">Solliciteer direct:</h2>
          <div class="vacatures">
            <div style="background: #f8fafc; padding: 15px; border-radius: 6px; margin-bottom: 10px;">
              <h3 style="margin: 0 0 5px 0; font-size: 16px; color: #2563eb;">Beveiligingsadviseur Rijksdienst</h3>
              <p style="margin:0; font-size:13px; color:#64748b;">Den Haag &bull; 36 uur &bull; Schaal 11</p>
            </div>
            <div style="background: #f8fafc; padding: 15px; border-radius: 6px; margin-bottom: 10px;">
              <h3 style="margin: 0 0 5px 0; font-size: 16px; color: #2563eb;">Junior Systeembeheerder</h3>
              <p style="margin:0; font-size:13px; color:#64748b;">Utrecht &bull; 40 uur &bull; Schaal 9</p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `);
  });


  // === CORE VACANCY SCANNER API ENDPOINT ===
  app.post("/api/analyze-target", async (req, res) => {
    const { url, requestType, customHeaders } = req.body;

    if (!url) {
      return res.status(400).json({ success: false, error: "URL is verplicht." });
    }

    let targetUrl = url;

    // Expand local nicknames
    if (url === "mock-open") {
      targetUrl = "http://localhost:3000/api/mock-site/open";
    } else if (url === "mock-secured") {
      targetUrl = "http://localhost:3000/api/mock-site/secured";
    } else if (url.startsWith("/")) {
      targetUrl = `http://localhost:3000${url}`;
    }

    const startTime = Date.now();
    const headers: Record<string, string> = {};

    // Configure Request Headers Strategy
    if (requestType === "stealth") {
      // Chrome/Chromium high-reputation footprint
      headers["User-Agent"] = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36";
      headers["Accept"] = "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7";
      headers["Accept-Language"] = "nl-NL,nl;q=0.9,en-US;q=0.8,en;q=0.7";
      headers["sec-ch-ua"] = '"Chromium";v="122", "Not(A:Brand";v="24", "Google Chrome";v="122"';
      headers["sec-ch-ua-mobile"] = "?0";
      headers["sec-ch-ua-platform"] = '"Windows"';
      headers["Sec-Fetch-Dest"] = "document";
      headers["Sec-Fetch-Mode"] = "navigate";
      headers["Sec-Fetch-Site"] = "none";
      headers["Sec-Fetch-User"] = "?1";
      headers["Upgrade-Insecure-Requests"] = "1";
    } else if (requestType === "mock-vpn" || requestType === "vip-ip") {
      // Simulated VPN/Proxy Headers: Residential IP forwarding spoof
      headers["User-Agent"] = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";
      headers["Accept"] = "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8";
      headers["Accept-Language"] = "nl,en;q=0.9";
      
      // Inject standard HTTP client forwarding indicators (tricks standard load balancers)
      // Standard residential proxy pattern
      const randomIp = `185.114.${Math.floor(Math.random() * 254) + 1}.${Math.floor(Math.random() * 254) + 1}`;
      headers["X-Forwarded-For"] = randomIp;
      headers["Client-IP"] = randomIp;
      headers["X-Real-IP"] = randomIp;
      headers["True-Client-IP"] = randomIp;
      headers["Via"] = "1.1 vegur, 1.1 proxy-cache-eu-west";
    } else if (requestType === "api-discovery") {
      // Fetching JSON specifically
      headers["User-Agent"] = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36";
      headers["Accept"] = "application/json, text/plain, */*";
      headers["Referer"] = targetUrl;
    } else {
      // Default: Simple node standard client (node-fetch standard behaviour)
      headers["User-Agent"] = "node-fetch/1.0 (+https://github.com/bitinn/node-fetch)";
      headers["Accept"] = "*/*";
    }

    // Merge in custom headers if any are supplied in request
    if (customHeaders && typeof customHeaders === "object") {
      Object.assign(headers, customHeaders);
    }

    try {
      // Configure controller with a safe 8-second timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8000);

      const response = await fetch(targetUrl, {
        method: "GET",
        headers,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      const duration = Date.now() - startTime;
      const status = response.status;
      const contentType = response.headers.get("content-type") || "unknown";

      // Reformat response headers safely for the frontend
      const resHeaders: Record<string, string> = {};
      response.headers.forEach((val, key) => {
        resHeaders[key] = val;
      });

      const bodyText = await response.text();
      const snippet = bodyText.slice(0, 3500);

      // --- BOT PROTECTION SIGNATURES PATTERN DETECTOR ---
      const detectedProtections: string[] = [];
      let hasBotProtection = false;

      // Checking Headers
      const serverHeader = (resHeaders["server"] || "").toLowerCase();
      const cfRayHeader = resHeaders["cf-ray"];
      const setCookie = (resHeaders["set-cookie"] || "").toLowerCase();
      const datadomeHeader = resHeaders["x-datadome-response"];

      if (serverHeader.includes("cloudflare") || cfRayHeader) {
        detectedProtections.push("Cloudflare CDN / WAF Shield");
        hasBotProtection = true;
      }
      if (serverHeader.includes("sucuri")) {
        detectedProtections.push("Sucuri WAF Security");
        hasBotProtection = true;
      }
      if (setCookie.includes("__cf_bm") || setCookie.includes("cf_clearance")) {
        detectedProtections.push("Cloudflare Advanced Bot Management Cookie");
        hasBotProtection = true;
      }
      if (datadomeHeader || setCookie.includes("datadome")) {
        detectedProtections.push("DataDome Real-Time Bot Protection");
        hasBotProtection = true;
      }
      if (setCookie.includes("incap_ses") || setCookie.includes("visid_incap") || serverHeader.includes("incapsula")) {
        detectedProtections.push("Imperva Incapsula Bot Shield");
        hasBotProtection = true;
      }

      // Checking Body content
      const lowerSnippet = snippet.toLowerCase();
      if (lowerSnippet.includes("cloudflare") && (lowerSnippet.includes("challenge") || lowerSnippet.includes("checking your browser") || lowerSnippet.includes("captcha-bypass"))) {
        if (!detectedProtections.includes("Cloudflare CDN / WAF Shield")) {
          detectedProtections.push("Cloudflare Challenge Page (JS-Challenge)");
        }
        hasBotProtection = true;
      }
      if (lowerSnippet.includes("recaptcha") || lowerSnippet.includes("g-recaptcha")) {
        detectedProtections.push("Google reCAPTCHA Challenge v2/v3");
        hasBotProtection = true;
      }
      if (lowerSnippet.includes("hcaptcha")) {
        detectedProtections.push("hCaptcha Challenge Block");
        hasBotProtection = true;
      }
      if (lowerSnippet.includes("perimeterx") || lowerSnippet.includes("px-captcha")) {
        detectedProtections.push("PerimeterX Bot Defender");
        hasBotProtection = true;
      }
      if (status === 403 && (lowerSnippet.includes("robot") || lowerSnippet.includes("blocked") || lowerSnippet.includes("scrape"))) {
        detectedProtections.push("Anti-Bot Request Blocking (HTTP 403)");
        hasBotProtection = true;
      }

      // Check if the page is a REST API json endpoint
      let isJSON = false;
      try {
        JSON.parse(bodyText.trim());
        isJSON = true;
      } catch (e) {
        isJSON = contentType.includes("json");
      }

      // Analyze structure and write comments/guidelines with AI
      let aiRecommendation = "";
      if (ai) {
        try {
          const aiPrompt = `
Je bent een Senior Scrapy / Web Scraping architect en expert in data-extractie en bot-preventie.
Analyseer de volgende HTTP response van een Nederlandse vacaturepagina.

--- TARGET INFORMATIE ---
URL: ${targetUrl}
Status: ${status} ${response.statusText}
Response Tijd: ${duration}ms
Inhoudstyp: ${contentType}
Bot-beveiliging gedetecteerd door signatures: ${detectedProtections.length > 0 ? detectedProtections.join(", ") : "Geen"}

--- RESPONSE SNIPPET (eerste 1800 karakters) ---
${snippet.slice(0, 1800)}

--- VRAGEN VOOR JOU ---
Geef een bondige en to the point technische aanbeveling in het Nederlands (max 250 woorden) met de volgende bulletpoints:
1. **Beoordeling**: Heeft deze specifieke site botpreventie of WAF? Waarom wel/niet (bijv. op basis van status of HTML)?
2. **Platform & Architectuur**: Is dit een klassieke CMS (WordPress/Drupal), een modern headless framework (React/Nuxt/Next.js met hydratie), of een directe API-endpoint? Hoe herken je dat aan de snippet?
3. **Optimale Crawling Methode**: Hoe kan de gebruiker dit het beste scrapen? Werkt klassieke HTML parsing (bijv. cheerio/jQuery selectors) of is het slimmer om de verborgen JSON API's op te sporen? Of is een browser-omgeving (zoals Puppeteer / Playwright) nodig wegens complexe javascript rendering of botpreventie?
4. **Legitiamiteit & Omwegen**: Noem eventuele slimme alternatieven als ze bestaan (zoals sitemaps.xml, RSS feeds, of openbare API endpoints zoals bij Carerix of Teamtailor).

Houd het technisch, deskundig en direct toepasbaar voor onze testopstelling. Noem geen illegale acties, focus uitsluitend op scraping-techniek en netwerkanalyse.
`;

          const aiResponse = await ai.models.generateContent({
            model: "gemini-3.5-flash",
            contents: aiPrompt,
          });

          aiRecommendation = aiResponse.text || "Geen aanbeveling gegenereerd.";
        } catch (aiErr: any) {
          aiRecommendation = `AI Analyse mislukt: ${aiErr.message || aiErr}. (Controleer uw GEMINI_API_KEY in Secrets).`;
        }
      } else {
        // Fallback recommendations if Gemini key is missing
        aiRecommendation = `Voeg een **GEMINI_API_KEY** toe in het **Settings > Secrets** paneel om een directe live AI engineering analyse te ontvangen over hoe je deze specifieke node kunt scrapen, hoe de HTML in elkaar zit en waar de backend endpoints verborgen liggen.
        
**Algemene Inspectie:**
- Statuscode **${status}** duidt op een ${status === 200 ? "succesvolle" : "beperkte of geblokkeerde"} query.
- ${hasBotProtection ? `Let op: Er is botpreventie gedetecteerd (${detectedProtections.join(", ")}). Directe fetch via scripts zal waarschijnlijk mislukken zonder browser emulatie.` : "Er zijn geen actieve cloud-beveiligingsschilden (zoals Cloudflare) gedetecteerd via signatures. Je kunt deze pagina waarschijnlijk direct met Cheerio/HTML parsers scrapen."}`;
      }

      res.json({
        success: true,
        url: targetUrl,
        status,
        statusText: response.statusText,
        duration,
        headers: resHeaders,
        hasBotProtection,
        detectedProtections,
        contentType,
        isJSON,
        snippet: snippet,
        aiRecommendation
      });

    } catch (err: any) {
      const duration = Date.now() - startTime;
      res.json({
        success: false,
        url: targetUrl,
        duration,
        error: err.message || "Netwerkfout tijdens het ophalen.",
        aiRecommendation: `**Ophaalfout [${err.name || "Error"}]:**
Deze website kon niet worden bereikt vanaf de server.
Dit kan worden veroorzaakt door:
1. De website blokkeert categorisch IP-reeksen van cloud providers (zoals Google Cloud Platform / Cloud Run).
2. Er is een DNS-resolutiefout of de website staat geen HTTPS-verbindingen toe zonder specifieke TLS handshakes.
3. De server heeft een verbindings-timeout bereikt.

**Geadviseerde omweg:**
Gebruik een browser-emulatietool (zoals Puppeteer, Playwright of een scraper service) gecombineerd met residentiële proxy's (roterende IP-adressen) om de shared Cloud Run IP-bereiken te omzeilen.`
      });
    }
  });


  // === VITE AND ENVIRONMENT HANDLERS ===
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
