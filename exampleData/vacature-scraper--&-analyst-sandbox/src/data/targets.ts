export interface VacancyTarget {
  id: string;
  name: string;
  url: string;
  category: "Overheid" | "Intermediair" | "Platform" | "Test-Lab";
  protection: "Laag" | "Gemiddeld" | "Hoog" | "Lab-Simulatie";
  techStack: string;
  tips: string;
}

export const PRESET_TARGETS: VacancyTarget[] = [
  {
    id: "mock-open",
    name: "Mock Site (Geen Beveiliging)",
    url: "mock-open",
    category: "Test-Lab",
    protection: "Lab-Simulatie",
    techStack: "Simpele HTML + Openbaar JSON API",
    tips: "Deze lokale oefenlocatie is 100% kwetsbaar. Test hoe je de vacatures direct binnenhaalt als HTML met de 'Klassieke Fetch' óf selecteer 'Directe API' om met één klik op de knop de hele database als schone JSON op te halen via het verborgen endpoint."
  },
  {
    id: "mock-secured",
    name: "Mock Site (Cloudflare Simulatie)",
    url: "mock-secured",
    category: "Test-Lab",
    protection: "Lab-Simulatie",
    techStack: "User-Agent Inspectie + WAF Simulatie",
    tips: "Deze lokale site simuleert de bot-detectie van systemen zoals Cloudflare. Als je 'Klassieke Fetch' gebruikt, word je direct geblokkeerd (403). Schakel over naar 'Evasieve Headers' om te zien hoe realistisch gesimuleerde browserhoofden de poorten kunnen openen."
  },
  {
    id: "defensie",
    name: "Werken bij Defensie",
    url: "https://www.werkenbijdefensie.nl/vacatures/niet-militaire-vacatures",
    category: "Overheid",
    protection: "Hoog",
    techStack: "Enterprise Security Proxy / F5 Server",
    tips: "Defensie-websites maken gebruik van strenge overheidsbeveiligingsprotocollen en WAFs. Klassieke scripts vanaf cloudservers (zoals Google Cloud of AWS) worden vaak direct geblokkeerd op IP-niveau. Tip: Gebruik hier browser emulatie, sitemap extraction of zoek naar verborgen RSS/XML-feeds waar ze vacatures publiceren."
  },
  {
    id: "barnes",
    name: "Barnes Recruitment",
    url: "https://barnes.nl/vacatures",
    category: "Intermediair",
    protection: "Gemiddeld",
    techStack: "Modern WordPress / AJAX Framework",
    tips: "Barnes maakt veelal gebruik van WordPress-koppelingen of custom backend-systemen om de vacatures in te laden. Inspecteer via de Network Tab in jouw browser of ze de data asynchroon ophalen uit een JSON endpoint, of dat het in de initiële paginaload HTML zit."
  },
  {
    id: "zzp-opdrachten",
    name: "ZZP Opdrachten",
    url: "https://www.zzp-opdrachten.nl/",
    category: "Platform",
    protection: "Gemiddeld",
    techStack: "Klassiek HTML / Rate Limited",
    tips: "Dit platform aggregeert opdrachten. Ze controleren voornamelijk op herhaaldelijke aanvragen binnen korte tijd (rate limiting). Een goede timing, gespreide requests, of het gebruik van sitemaps is hier effectief."
  },
  {
    id: "overheid-zzp",
    name: "Overheid ZZP",
    url: "https://overheidzzp.nl/",
    category: "Overheid",
    protection: "Laag",
    techStack: "WordPress CMS Backend",
    tips: "OverheidZZP draait op WordPress. Dit is een goudmijn voor scrapers! WordPress-sites hebben standaard de REST API openstaan. Probeer in plaats van HTML-scraping direct de JSON aan te vragen via: 'https://overheidzzp.nl/wp-json/wp/v2/pages' of '/wp-json/wp/v2/posts' om data gestructureerd binnen te trekken."
  },
  {
    id: "striive",
    name: "Striive Platform",
    url: "https://www.striive.com",
    category: "Platform",
    protection: "Hoog",
    techStack: "Headless Web-App (Single Page Application)",
    tips: "Striive is een modern portaal dat de hele interface asynchroon opbouwt via JavaScript. Als je de HTML scant, zie je alleen een lege template. De omweg is hier goud: open de netwerkanalyse in je browser, zoek de vacatures en steel de exacte API-endpoints. Ze sturen schone JSON terug!"
  },
  {
    id: "freep",
    name: "Freep",
    url: "https://freep.nl",
    category: "Platform",
    protection: "Laag",
    techStack: "Standaard Relational Web Layout",
    tips: "Freep is een directe portaal voor IT freelancetenders. De data staat in een gestructureerde tabel in de HTML. Kan gemakkelijk met eenvoudige Cheerio-achtige selectors gecrawld worden, mits de User-Agent niet leeg is."
  },
  {
    id: "matchd",
    name: "Matchd",
    url: "https://matchd.nl",
    category: "Intermediair",
    protection: "Gemiddeld",
    techStack: "Carerix / Recruitment XML-Feed",
    tips: "Veel intermediairs zoals Matchd werken met gecentraliseerde ATS-software (zoals Carerix of OTYS). Deze softwares leveren vaak openbare XML-feeds voor partners. Het scrapen van de HTML is omslachtig; zoek in Google naar 'Matchd xml feed' of inspecteer hun bron naar vacature-aggregatie links."
  },
  {
    id: "joinuz",
    name: "Joinuz",
    url: "https://www.joinuz.nl",
    category: "Intermediair",
    protection: "Laag",
    techStack: "Klassiek CMS Portal",
    tips: "Heeft nagenoeg geen actieve botbarrières zolang je jezelf bekendmaakt met een legitieme User-Agent header (geen lege curl-aanvraag)."
  },
  {
    id: "dedetacheerders",
    name: "De Detacheerders",
    url: "https://dedetacheerders.nl",
    category: "Intermediair",
    protection: "Laag",
    techStack: "Standaard HTML / Drupal",
    tips: "Gebruikt een traditionele server-side rendered structuur. HTML-componenten zijn eenvoudig traceerbaar en makkelijk uit te lezen."
  }
];
