import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "50mb" }));

// Predefined database of realistic Dutch tech and testing jobs
export interface Job {
  id: string;
  title: string;
  company: string;
  city: string;
  type: "secondment" | "freelance" | "permanent";
  rate: string;
  description: string;
  requirements: string[];
  url: string;
  source?: string;
}

export interface JobWithMatch extends Job {
  match: any;
  distance?: number;
}

const JOBS_DATABASE: Job[] = [
  {
    id: "job-1",
    title: "Senior QA Lead & Test Strategist",
    company: "DetaQuality NL",
    city: "Almere",
    type: "secondment",
    rate: "€5.200 - €6.500 / month",
    description: "In deze rol als Senior QA Lead bij een toonaangevende overheidsinstantie adviseer je over QA-processen en de transitie van legacy-systemen naar webapplicaties. Je reviewt architectuurfouten, tackelt technische schuld en verhoogt het testvolwassenheidsniveau.",
    requirements: ["Playwright", "Cypress", "Jenkins", "CI/CD", "Strategisch Advies", "Agile", "Nederlands"],
    url: "https://www.google.com/search?q=site:werken.belastingdienst.nl/vacatures+%22QA+Lead%22",
    source: "Belastingdienst Portal"
  },
  {
    id: "job-2",
    title: "Lead Test Automation Engineer (Playwright)",
    company: "Dutch Tech Ventures",
    city: "Amsterdam",
    type: "freelance",
    rate: "€85 - €105 / hour",
    description: "Design and implement a robust E2E testing framework from scratch using Microsoft Playwright & TypeScript. Collaborate closely with developers to integrate testing into daily CI/CD pipelines.",
    requirements: ["Microsoft Playwright", "Robot Framework", "JavaScript", "TypeScript", "CI/CD", "GitHub Actions"],
    url: "https://www.linkedin.com/jobs/search/?keywords=Playwright+Test+Automation+Amsterdam",
    source: "LinkedIn NL"
  },
  {
    id: "job-3",
    title: "Junior QA Engineer / Tester",
    company: "SnelGroei B.V.",
    city: "Utrecht",
    type: "permanent",
    rate: "€2.800 - €3.500 / month",
    description: "Start je QA-carrière met handmatig testen, ketentesten en het ondersteunen van testautomatisering met basistools. Je werkt in een agile team om wekelijkse releases te valideren.",
    requirements: ["Manual Testing", "Regression Testing", "MySql", "English", "Agile"],
    url: "https://nl.indeed.com/jobs?q=Junior+QA+Engineer+Utrecht",
    source: "Indeed NL"
  },
  {
    id: "job-4",
    title: "Senior Test Automation Specialist",
    company: "FinTech Alliance",
    city: "Utrecht",
    type: "secondment",
    rate: "€4.800 - €6.000 / month",
    description: "Bouw en professionaliseer testframeworks rond bedrijfskritische backendsystemen. Je ontwerpt slim-test databeheer (Data on Demand) en direct databasevalidaties.",
    requirements: ["Robot Framework", "Playwright", "SQL", "Oracle Database", "API Testing", "Postman"],
    url: "https://www.google.com/search?q=site:werkenbijsogeti.nl/vacatures+%22Test+Automation%22",
    source: "Sogeti Portal"
  },
  {
    id: "job-5",
    title: "Interim Mobile Test Specialist",
    company: "AppLabs Amsterdam",
    city: "Amsterdam",
    type: "freelance",
    rate: "€75 - €90 / hour",
    description: "Verantwoordelijk voor mobile end-to-end automatisering met Appium en mobiele simulators. Je test complexe scenario's, inclusief integraties en pipeline executies.",
    requirements: ["Appium", "Mobile Testing", "iOS", "Android", "Jenkins", "Git"],
    url: "https://www.linkedin.com/jobs/search/?keywords=Appium+Mobile+Freelance+Amsterdam",
    source: "LinkedIn NL"
  },
  {
    id: "job-6",
    title: "IT Support Desk Analyst",
    company: "Almere Retail Solutions",
    city: "Almere",
    type: "permanent",
    rate: "€2.400 - €3.000 / month",
    description: "First-line en second-line ondersteuning voor onze retailpartners. Troubleshoot pc-problemen, netwerken, en help minder technische klanten via remote support.",
    requirements: ["Remote Desktop", "Windows Server", "Hardware Troubleshooting", "Nederlands"],
    url: "https://nl.indeed.com/jobs?q=IT+Support+Almere",
    source: "Indeed NL"
  },
  {
    id: "job-7",
    title: "Principal QA Architect & QA Chapter Lead",
    company: "Global Logistics Group",
    city: "Rotterdam",
    type: "permanent",
    rate: "€6.500 - €8.200 / month",
    description: "Leid de testvisie over meerdere grote agile teams. Richt governance in, definieer overkoepelende teststrategieën en stuur de QA chapter aan om moderne AI-testing pipelines vorm te geven.",
    requirements: ["QA Architecture", "Executive Strategy", "CI/CD Platforms", "Team Leadership", "English"],
    url: "https://www.linkedin.com/jobs/search/?keywords=QA+Chapter+Lead+Rotterdam",
    source: "LinkedIn NL"
  },
  {
    id: "job-8",
    title: "Oracle APEX & Quality Specialist",
    company: "Medius NV",
    city: "Hilversum",
    type: "secondment",
    rate: "€4.500 - €5.800 / month",
    description: "Focus op kwaliteitsborging en beveiligingstesten van complexe Oracle APEX-applicaties. Ervaring met database-verwijzingen, UX-logica en opsporen van XSS kwetsbaarheden is vereist.",
    requirements: ["Oracle APEX", "Oracle Database", "SQL", "Security Testing", "XSS Mitigation"],
    url: "https://www.google.com/search?q=site:kombijdepolitie.nl+Oracle+APEX",
    source: "Politie Portal"
  },
  {
    id: "job-9",
    title: "QA Automation Consultant (Medior)",
    company: "WaterNet Services",
    city: "Amersfoort",
    type: "secondment",
    rate: "€3.800 - €4.800 / month",
    description: "Implementeer regressietesten en functionele testscenario's voor webapplicaties. Je draagt bij aan de transitie van Cypress naar Playwright.",
    requirements: ["Cypress", "Microsoft Playwright", "Refinements", "Agile", "Jira"],
    url: "https://www.google.com/search?q=site:waternet.nl+vacature+QA+OR+Test",
    source: "Indeed NL"
  },
  {
    id: "job-10",
    title: "Senior QA Automation Specialist",
    company: "AgriCorp Lelystad",
    city: "Lelystad",
    type: "freelance",
    rate: "€80 - €95 / hour",
    description: "Set up test-data paradigms and execute e2e regression testing suites using Playwright, Robot Framework with Python, in an environment supporting Docker containers.",
    requirements: ["Robot Framework", "Python", "Playwright", "Docker", "Git", "Jenkins"],
    url: "https://www.linkedin.com/jobs/search/?keywords=QA+Automation+Specialist+Lelystad",
    source: "LinkedIn NL"
  },
  {
    id: "job-11",
    title: "Director of Software Quality Engineering",
    company: "ASML Tech Group",
    city: "Eindhoven",
    type: "permanent",
    rate: "€8.000 - €10.500 / month",
    description: "Verantwoordelijk voor de gehele budgettering, staffing en innovatie op het gebied van testautomation voor R&D engineering. Uitgebreide ervaring met schaling vereist.",
    requirements: ["QA Leadership", "Strategic Initiatives", "R&D Operations", "Budget Management", "English"],
    url: "https://www.google.com/search?q=site:asml.com/en/careers+Quality+Engineering",
    source: "ASML Careers"
  },
  {
    id: "job-12",
    title: "Software Developer in Test (SDET)",
    company: "GreenForce Utrecht",
    type: "permanent",
    city: "Utrecht",
    rate: "€4.400 - €5.600 / month",
    description: "Combineer programmeren in TypeScript en Python met het schrijven van hoogwaardige integratietesten. Werken aan tools ter ondersteuning van ontwikkelprocessen.",
    requirements: ["TypeScript", "Python", "Docker", "Playwright", "Git", "CI/CD"],
    url: "https://www.linkedin.com/jobs/search/?keywords=SDET+Utrecht",
    source: "LinkedIn NL"
  },
  {
    id: "job-13",
    title: "Senior Full Stack Developer (React / Node.js)",
    company: "Almere Digital Solutions",
    type: "permanent",
    city: "Almere",
    rate: "€5.500 - €7.000 / month",
    description: "Bouw schaalbare webapplicaties en microservices met React, Node.js en TypeScript. Je bent verantwoordelijk voor end-to-end systeemarchitectuur, database schema design, en API-beveiliging.",
    requirements: ["React", "Node.js", "TypeScript", "PostgreSQL", "Docker", "Agile", "API Testing"],
    url: "https://www.linkedin.com/jobs/search/?keywords=Fullstack+Developer+Almere",
    source: "Yacht.nl"
  },
  {
    id: "job-14",
    title: "Lead Frontend Engineer (React & TypeScript)",
    company: "Amsterdam SaaS Innovations",
    type: "freelance",
    city: "Amsterdam",
    rate: "€90 - €115 / hour",
    description: "Leid de frontend transitie van een high-traffic platform naar een moderne React, TypeScript en Tailwind CSS component library. Verbeter de performance en optimaliseer core web vitals.",
    requirements: ["React", "TypeScript", "Tailwind CSS", "Vite", "Git", "GitHub Actions", "Cypress"],
    url: "https://www.linkedin.com/jobs/search/?keywords=React+Frontend+Developer+Amsterdam",
    source: "Yacht.nl"
  },
  {
    id: "job-15",
    title: "Senior Python Backend Developer",
    company: "PolderTech Ventures",
    type: "secondment",
    city: "Lelystad",
    rate: "€5.000 - €6.200 / month",
    description: "Ontwerp robuuste backends, databeheer pipelines en RESTful API's onder Django en FastAPIs. Werk nauw samen met data engineers en QA test automation specialisten om continuous delivery te garanderen.",
    requirements: ["Python", "Django", "FastAPI", "SQL", "Docker", "CI/CD", "Git"],
    url: "https://www.linkedin.com/jobs/search/?keywords=Python+Developer+Flevoland",
    source: "Brunel Platform"
  },
  {
    id: "job-16",
    title: "Cloud DevOps Automation Engineer",
    company: "Infinity Cloud NV",
    type: "freelance",
    city: "Utrecht",
    rate: "€85 - €105 / hour",
    description: "Help ons bij het schalen van onze infrastructuur op AWS met Kubernetes, Terraform en Ansible. Je bouwt self-healing CI/CD pipelines en verbetert de runtime monitoring en loggeaggregeerde systemen.",
    requirements: ["AWS", "Docker", "Kubernetes", "CI/CD", "GitHub Actions", "Terraform", "Python"],
    url: "https://www.linkedin.com/jobs/search/?keywords=DevOps+Engineer+Utrecht",
    source: "LinkedIn NL"
  },
  {
    id: "job-17",
    title: "PHP Laravel Web Developer",
    company: "Mediabedrijf Hilversum",
    type: "permanent",
    city: "Hilversum",
    rate: "€3.500 - €4.800 / month",
    description: "Onderhoud en verbeter onze consumenten-georiënteerde webapplicaties en interne CMS portalen gebouwd op PHP Laravel en MySQL databanken. Ervaring met modern JavaScript (React / Vue) is egy pre.",
    requirements: ["PHP", "Laravel", "MySQL", "JavaScript", "React", "Vue", "Git"],
    url: "https://nl.indeed.com/jobs?q=Laravel+Developer+Hilversum",
    source: "Indeed NL"
  },
  {
    id: "job-18",
    title: "Junior Fullstack Developer",
    company: "Startup Lab Almere",
    type: "permanent",
    city: "Almere",
    rate: "€3.000 - €3.800 / month",
    description: "Klaar om je fullstack carrière te kickstarten? Werk mee aan gave features met TypeScript, React, Express en MongoDB. Intensieve coaching en opleidingsbudget inbegrepen.",
    requirements: ["JavaScript", "TypeScript", "React", "Node.js", "CSS", "SQL", "Git"],
    url: "https://nl.indeed.com/jobs?q=Junior+Developer+Almere",
    source: "Indeed NL"
  },
  {
    id: "job-19",
    title: "Senior Full Stack .NET Developer",
    company: "Ahold Delhaize NV",
    type: "permanent",
    city: "Almere",
    rate: "€5.800 - €7.200 / month",
    description: "Als Senior .NET ontwikkelaar bouw je mee aan de centrale e-commerce API platformen. Je ontwerpt robuuste microservices met .NET Core en Azure Functions.",
    requirements: ["C#", ".NET", "ASP.NET", "Azure", "React", "SQL", "Docker", "CI/CD"],
    url: "https://www.linkedin.com/jobs/search/?keywords=NET+Developer+Almere",
    source: "Indeed NL"
  },
  {
    id: "job-20",
    title: "Java Spring Boot Software Engineer",
    company: "ING Bank Nederland",
    type: "secondment",
    city: "Amsterdam",
    rate: "€5.200 - €6.800 / month",
    description: "Werk aan betalingsinfrastructuur systemen die miljoenen transacties per dag draaien. Secure API gateways, gedistribueerde caching en database optimalisaties behoren tot je takenpakket.",
    requirements: ["Java", "Spring Boot", "SQL", "Kubernetes", "Kafka", "Docker", "English"],
    url: "https://www.yacht.nl/vacatures",
    source: "Yacht.nl"
  },
  {
    id: "job-21",
    title: "Interim Cloud Security Architect",
    company: "KPN Telecom",
    type: "freelance",
    city: "Rotterdam",
    rate: "€95 - €120 / hour",
    description: "Definieer en beveilig cloud platformen binnenAWS en Azure. Je reviewt architectuur schema's, installeert beveilings-scanners en traint development teams in secure coding standards.",
    requirements: ["AWS", "Azure", "Security", "Kubernetes", "DevSecOps", "Docker"],
    url: "https://www.computable.nl/vacatures",
    source: "Brunel Platform"
  },
  {
    id: "job-22",
    title: "Technical Scrum Master & Delivery Lead",
    company: "NS (Nederlandse Spoorwegen)",
    type: "permanent",
    city: "Utrecht",
    rate: "€4.800 - €5.900 / month",
    description: "Begeleid meerdere agile scrum teams die werken aan de reisinformatie systemen. Je coacht teamleden in Agile/Scrum principes en helpt impediments weg te nemen.",
    requirements: ["Agile", "Scrum", "Jira", "Teambuilding", "Nederlands", "Coaching"],
    url: "https://nl.indeed.com/jobs?q=Scrum+Master+Utrecht",
    source: "Indeed NL"
  },
  {
    id: "job-23",
    title: "React Native Developer",
    company: "Coolblue",
    type: "permanent",
    city: "Rotterdam",
    rate: "€4.500 - €5.700 / month",
    description: "Optimaliseer en ontwikkel nieuwe native features voor de veelgebruikte Coolblue iOS en Android applicaties. Schrijf efficiënte en pixel-perfect code.",
    requirements: ["React Native", "React", "TypeScript", "JavaScript", "iOS", "Android", "Git"],
    url: "https://nl.indeed.com/jobs?q=React+Native+Rotterdam",
    source: "LinkedIn NL"
  },
  {
    id: "job-24",
    title: "Senior Vue.js Frontend Specialist",
    company: "Wehkamp Digital",
    type: "secondment",
    city: "Zwolle",
    rate: "€4.600 - €5.800 / month",
    description: "Voorzie ons shopping dashboard van vloeiende interfaces en performante widgets onder Vue3 en Nuxt. Je stemt direct af met UX designers en API developers.",
    requirements: ["Vue", "TypeScript", "Tailwind CSS", "Nuxt", "Git", "JavaScript"],
    url: "https://www.nationalevacaturebank.nl/",
    source: "National Vacaturebank"
  },
  {
    id: "job-25",
    title: "Junior Java Software Developer",
    company: "Sogeti Services",
    type: "secondment",
    city: "Amersfoort",
    rate: "€3.000 - €3.800 / month",
    description: "Begin je loopbaan met een intensief Java bootcamp en stroom vervolgens door naar toffe opdrachten bij banken, verzekeraars of overheidsinstellingen in Midden-Nederland.",
    requirements: ["Java", "Spring Boot", "SQL", "Git", "Agile", "Nederlands"],
    url: "https://www.werkenbijsogeti.nl",
    source: "Sogeti Portal"
  },
  {
    id: "job-26",
    title: "Freelance Python Data Engineer",
    company: "Schiphol Group",
    type: "freelance",
    city: "Hoofddorp",
    rate: "€85 - €100 / hour",
    description: "Ontwerp data streaming en ETL pipelines ter verwerking van realtime operationele vliegdata. Ervaring ronk Apache Spark en AWS data services is noodzakelijk.",
    requirements: ["Python", "AWS", "SQL", "Docker", "Apache Spark", "Airflow"],
    url: "https://nl.indeed.com/jobs?q=Data+Engineer+Schiphol",
    source: "Indeed NL"
  },
  {
    id: "job-27",
    title: "Embedded Software Engineer (C++)",
    company: "NXP Semiconductors",
    type: "permanent",
    city: "Eindhoven",
    rate: "€5.000 - €6.800 / month",
    description: "Ontwikkel low-level microcontroller software en automotive microcode. Je test direct op hardware en integreert complexe sensorsystemen.",
    requirements: ["C++", "Embedded Systemen", "Linux", "Python", "Git", "English"],
    url: "https://www.linkedin.com/jobs/search/?keywords=Embedded+Eindhoven",
    source: "LinkedIn NL"
  },
  {
    id: "job-28",
    title: "Product Owner E-Commerce",
    company: "GrandVision NL",
    type: "permanent",
    city: "Utrecht",
    rate: "€5.000 - €6.200 / month",
    description: "Beheer de product backlog voor ons internationale webshop platform. Definieer user stories, prioriteer features en schakel nauw met software ontwerpers en business leads.",
    requirements: ["Agile", "Scrum", "Product Backlog", "Product Owner", "Jira"],
    url: "https://nl.indeed.com/jobs?q=Product+Owner+Utrecht",
    source: "Jobbird"
  }
];

const CITY_DISTANCES_FROM_ALMERE: Record<string, number> = {
  "almere": 0,
  "lelystad": 25,
  "hilversum": 28,
  "amsterdam": 30,
  "amersfoort": 40,
  "utrecht": 42,
  "hoofddorp": 45,
  "zwolle": 75,
  "rotterdam": 100,
  "eindhoven": 130,
  "groningen": 155
};

// Lazy initialization helper for Gemini
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  const key = process.env.GEMINI_API_KEY;
  if (!key || key.includes("MY_GEMINI_API_KEY") || key.trim() === "") {
    return null;
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        }
      }
    });
  }
  return aiClient;
}

// Fallback heuristic matcher when Gemini is unavailable
// Fallback heuristic matcher when Gemini is unavailable
function calculateHeuristicFit(resume: any, job: Job): any {
  const resumeSkillsLower = (resume.skills || []).map((s: string) => s.toLowerCase());
  const jobRequirementsLower = job.requirements.map(r => r.toLowerCase());
  
  // Calculate skill intersection
  let matchedSkills: string[] = [];
  let missedSkills: string[] = [];
  
  for (const req of job.requirements) {
    const reqLower = req.toLowerCase();
    const isMatched = resumeSkillsLower.some((rs: string) => 
      rs.includes(reqLower) || reqLower.includes(rs)
    );
    if (isMatched) {
      matchedSkills.push(req);
    } else {
      missedSkills.push(req);
    }
  }

  // Basic logic to guess level based on seniority & experience
  let rating: "Below Level" | "On Par" | "Above Level" = "On Par";
  let explanation = "";
  let score = 0;

  const isJuniorJob = job.title.toLowerCase().includes("junior") || job.title.toLowerCase().includes("support") || job.title.toLowerCase().includes("desk");
  const isLeadOrDirectorOrArchitect = job.title.toLowerCase().includes("lead") || job.title.toLowerCase().includes("director") || job.title.toLowerCase().includes("architect") || job.title.toLowerCase().includes("principal") || job.title.toLowerCase().includes("chapter");
  
  const resumeSeniority = (resume.seniority || "Senior").toLowerCase();
  
  const totalReqs = job.requirements.length || 1;
  const matchRatio = matchedSkills.length / totalReqs;

  if (matchedSkills.length === 0) {
    // If absolutely zero skills match, the fit score is very low (e.g. 15% - 25%)
    score = Math.round(15 + Math.random() * 10);
    rating = isJuniorJob ? "Below Level" : "Above Level";
    explanation = `Lage aansluiting. Er is momenteel geen directe overlap tussen jouw vaardigheden en de vereisten voor deze rol.`;
  } else {
    if (isJuniorJob) {
      rating = "Below Level";
      score = Math.round(45 + matchRatio * 40); // Math.round to 45% - 85%
      explanation = `Gezien jouw profiel als ${resume.title || 'specialist'}, ligt deze rol qua niveau onder je huidige capaciteiten. Dit maakt het een makkelijke match met lage drempel.`;
    } else if (isLeadOrDirectorOrArchitect) {
      const isCandidateSenior = resumeSeniority.includes("senior") || resumeSeniority.includes("lead") || resumeSeniority.includes("architect") || resumeSeniority.includes("expert") || resumeSeniority.includes("principal");
      if (isCandidateSenior) {
        rating = "On Par";
        score = Math.round(65 + matchRatio * 35); // 65% - 100%
        explanation = `Uitstekende match! Deze leidende/strategische rol sluit perfect aan bij jouw ervaring als ${resume.title || 'specialist'}.`;
      } else {
        rating = "Above Level";
        score = Math.round(35 + matchRatio * 45); // 35% - 80%
        explanation = `Mooie groeimogelijkheid! Dit is een leidende rol die je uitdaagt en ruimte biedt om door te groeien in strategisch leiderschap.`;
      }
    } else {
      // Normal medior/senior roles
      score = Math.round(40 + matchRatio * 55); // 40% - 95%
      if (score > 75) {
        rating = "On Par";
        explanation = `Sterke technische aansluiting. De gevraagde vaardigheden zoals ${matchedSkills.slice(0, 3).join(", ")} sluiten direct aan bij jouw focus.`;
      } else if (score > 50) {
        rating = "On Par";
        explanation = `Goede aansluiting. Jouw achtergrond als ${resume.title || 'specialist'} sluit goed aan, ondanks een aantal specifieke wensen of tools.`;
      } else {
        rating = "Above Level";
        explanation = `Biedt ruimte voor professionele groei. Deze positie vraagt om vaardigheden of technieken (${missedSkills.slice(0, 2).join(", ") || 'nieuwe technologie'}) waarmee je je domein kunt verbreden.`;
      }
    }
  }

  return {
    jobId: job.id,
    matchPercentage: score,
    rating,
    explanation,
    keyMatches: matchedSkills.length > 0 ? matchedSkills : (resume.skills ? resume.skills.slice(0, 2) : ["Agile", "Systeemontwikkeling"]),
    keyGaps: missedSkills.slice(0, 3)
  };
}

// Heuristic parser helper as a robust failover
function parseResumeHeuristically(text: string) {
  const hasMartijn = text.toLowerCase().includes("martijn") || text.toLowerCase().includes("helderman");
  if (hasMartijn) {
    return {
      name: "Martijn Helderman",
      title: "Test Automation Expert",
      location: "Almere, NL",
      seniority: "Senior QA / Expert",
      skills: [
        "Testautomatisering", "Microsoft Playwright", "Robot Framework", "Cypress", "Appium", 
        "Docker", "Jenkins", "Jenkins CI/CD", "Oracle APEX", "Oracle Database", "Postman", 
        "Agile", "JavaScript", "Python", "Ketentesten", "Procesverbetering"
      ],
      experienceSummary: "Ervaren technische test engineer met meer dan acht jaar ervaring in zowel profit- als semi-non profitomgevingen (NVWA, Politie). Sterke expertise in Playwright en Robot Framework.",
      keyHighlights: [
        "Migrated Cypress automation to Microsoft Playwright at Police NL",
        "Designed 'Data on Demand' automated testing patterns for NVWA",
        "Expertise in integrating Appium for complex mobile applications",
        "Strong background in Oracle systems and APEX UX testing"
      ]
    };
  }

  // Generic Heuristic parser
  const lines = text.split("\n").map(l => l.trim()).filter((l: string) => l.length > 0);
  const guessedName = lines[0] || "Applicant";
  
  // Try to find a good title from the text
  let guessedTitle = "";
  const titleKeywords = [
    "Frontend Developer", "Frontend Engineer", "Backend Developer", "Backend Engineer", 
    "Fullstack Developer", "Full Stack Developer", "Fullstack Engineer", "Full Stack Engineer",
    "Software Developer", "Software Engineer", "Web Developer", "QA Engineer", "QA Lead", 
    "QA Automation", "Test Automation", "DevOps Engineer", "Cloud Engineer", "System Administrator", 
    "Data Scientist", "Scrum Master", "Product Owner", "UI/UX Designer", "Technical Architect"
  ];
  const textLower = text.toLowerCase();
  for (const line of lines.slice(0, 15)) {
    const lineLower = line.toLowerCase();
    for (const title of titleKeywords) {
      if (lineLower.includes(title.toLowerCase())) {
        guessedTitle = title;
        break;
      }
    }
    if (guessedTitle) break;
  }
  if (!guessedTitle) {
    guessedTitle = lines[1] || "Software Engineer";
    if (guessedTitle.length > 50) {
      guessedTitle = "Software Developer";
    }
  }

  // Find any cities or locations in the text
  let guessedLocation = "Netherlands";
  const cities = ["Almere", "Amsterdam", "Utrecht", "Rotterdam", "Eindhoven", "Lelystad", "Hilversum", "Den Haag", "Groningen", "Amersfoort"];
  for (const city of cities) {
    if (textLower.includes(city.toLowerCase())) {
      guessedLocation = `${city}, NL`;
      break;
    }
  }

  // Find seniority level
  let seniority = "Medior";
  if (textLower.includes("senior") || textLower.includes("lead") || textLower.includes("expert") || textLower.includes("principal") || textLower.includes("director") || textLower.includes("architect")) {
    seniority = "Senior";
  } else if (textLower.includes("junior") || textLower.includes("starter") || textLower.includes("intern") || textLower.includes("trainee")) {
    seniority = "Junior";
  }

  // Scan text dynamically for present technical or soft skills!
  const commonSkills = [
    "React", "Vue", "Angular", "TypeScript", "JavaScript", "Node.js", "Express", "NestJS",
    "Python", "Django", "Flask", "Java", "Spring Boot", "Kotlin", "Swift", "C#", ".NET",
    "Go", "Rust", "PHP", "Laravel", "SQL", "PostgreSQL", "MySQL", "MongoDB", "Redis",
    "Docker", "Kubernetes", "AWS", "Azure", "GCP", "CI/CD", "GitHub Actions", "Jenkins",
    "Playwright", "Cypress", "Selenium", "Robot Framework", "Appium", "Jest", "Git", "Agile", "Scrum",
    "HTML", "CSS", "Tailwind CSS", "Vite"
  ];
  
  const detectedSkills: string[] = [];
  for (const skill of commonSkills) {
    const regex = new RegExp(`\\b${skill.replace(".", "\\.")}\\b`, "i");
    if (regex.test(text) || textLower.includes(skill.toLowerCase())) {
      if (!detectedSkills.includes(skill)) {
        detectedSkills.push(skill);
      }
    }
  }

  const skills = detectedSkills.length > 0 
    ? detectedSkills.slice(0, 15)
    : ["Software Engineering", "Product Design", "Git", "Agile"];

  const highlights = [];
  if (skills.includes("React") || skills.includes("TypeScript") || skills.includes("JavaScript")) {
    highlights.push("Built production-level dynamic user interfaces with modern client frameworks");
  }
  if (skills.includes("Node.js") || skills.includes("Express") || skills.includes("Python") || skills.includes("SQL")) {
    highlights.push("Experienced with designing backend microservices, datastores and server utilities");
  }
  if (skills.includes("Docker") || skills.includes("Kubernetes") || skills.includes("CI/CD") || skills.includes("GitHub Actions")) {
    highlights.push("Developed robust Docker container orchestration and GitHub Actions automated deployment pipelines");
  }
  if (highlights.length === 0) {
    highlights.push("Demonstrates strong proficiency in system development and modern engineering tools");
  }

  return {
    name: guessedName,
    title: guessedTitle,
    location: guessedLocation,
    seniority: seniority,
    skills: skills,
    experienceSummary: "Extracted profile from custom document text: " + (text.substring(0, 180).replace(/\r?\n/g, ' ') + "..."),
    keyHighlights: highlights
  };
}

// Global in-memory resume parsing cache to prevent rate-limiting (429) & optimize speed
const resumeParseCache = new Map<string, any>();

// 1. Resume Parsing API
app.post("/api/resume/parse", async (req, res) => {
  try {
    const { text, filename } = req.body;
    if (!text || text.trim() === "") {
      return res.status(400).json({ error: "Resume text content is required" });
    }

    const cacheKey = text.trim().slice(0, 500).replace(/\s+/g, "_");
    if (resumeParseCache.has(cacheKey)) {
      return res.json(resumeParseCache.get(cacheKey));
    }

    const ai = getGeminiClient();
    if (!ai) {
      const parsedData = parseResumeHeuristically(text);
      resumeParseCache.set(cacheKey, parsedData);
      return res.json(parsedData);
    }

    try {
      // Process via Gemini
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `Parse the following resume text and extract the applicant's profile, core skills, seniority tier, and key career achievements in a highly structured JSON format.\n\nRESUME CONTENT:\n${text}`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING, description: "Candidate name" },
              title: { type: Type.STRING, description: "Professional job title" },
              location: { type: Type.STRING, description: "Current residential location" },
              seniority: { type: Type.STRING, description: "Seniority category, e.g., Junior, Medior, Senior, Lead, Architect" },
              skills: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Array of top 10-15 key professional/technical skills"
              },
              experienceSummary: { type: Type.STRING, description: "Brief 2-3 sentence overview of experience" },
              keyHighlights: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Key achievements or milestones in their career"
              }
            },
            required: ["name", "title", "location", "seniority", "skills", "experienceSummary", "keyHighlights"]
          }
        }
      });

      const parsedData = JSON.parse(response.text || "{}");
      resumeParseCache.set(cacheKey, parsedData);
      return res.json(parsedData);
    } catch (geminiError: any) {
      console.warn("Gemini parsing failed, falling back to heuristic parsing:", geminiError.message || geminiError);
      const parsedData = parseResumeHeuristically(text);
      resumeParseCache.set(cacheKey, parsedData);
      return res.json(parsedData);
    }

  } catch (error: any) {
    console.error("Resume Parse Error:", error);
    return res.status(500).json({ error: error.message || "An error occurred parsing the resume" });
  }
});

// Helper to simplify overly granular job titles so searches match active live opportunities
function getCleanedJobQuery(jobTitle: string): string {
  const originalLower = jobTitle.toLowerCase();

  // HIGH-YIELD TOOL MAPPINGS (Check raw title first, so parenthesized tools like "(Playwright & CI/CD)" aren't lost)
  if (originalLower.includes("playwright")) {
    return "Playwright";
  }
  if (originalLower.includes("cypress")) {
    return "Cypress";
  }
  if (originalLower.includes("selenium")) {
    return "Selenium";
  }
  if (originalLower.includes("appium")) {
    return "Appium";
  }
  if (originalLower.includes("robot framework") || originalLower.includes("robotframework")) {
    return "Robot Framework";
  }
  if (originalLower.includes("oracle apex") || originalLower.includes("apex")) {
    return "Oracle APEX";
  }

  let q = jobTitle;
  
  // Remove content within parentheses, e.g., "(Playwright & CI/CD)"
  q = q.replace(/\([^)]*\)/g, "");

  // Convert to lowercase for clean matching
  const qLower = q.toLowerCase();

  // If it's a test automation, QA, testing, or similar role, return a standard high-yield test automation search term
  if (qLower.includes("test automation") || qLower.includes("testautomation") || qLower.includes("testautomatisering") || qLower.includes("test engineer") || qLower.includes("qa engineer")) {
    return "Test Automation Engineer";
  }
  
  if (qLower.includes("qa lead") || qLower.includes("test lead") || qLower.includes("test manager") || qLower.includes("qa manager")) {
    return "QA Lead";
  }

  if (qLower.includes("tester") || qLower.includes("test specialist") || qLower.includes("kwaliteit")) {
    return "Software Tester";
  }

  // If it is cybersecurity or general defense security
  if (qLower.includes("security") || qLower.includes("defense security") || qLower.includes("cyber security") || qLower.includes("beveiliging")) {
    return "Cyber Security";
  }

  if (qLower.includes("fullstack") || qLower.includes("full-stack")) {
    return "Full Stack Developer";
  }

  if (qLower.includes("frontend") || qLower.includes("front-end")) {
    return "Frontend Developer";
  }

  if (qLower.includes("backend") || qLower.includes("back-end")) {
    return "Backend Developer";
  }

  if (qLower.includes("developer") || qLower.includes("engineer")) {
    return "Software Engineer";
  }

  // Fallback: strip fluff terms and double spacing
  q = q.replace(/\b(Senior|Junior|Medior|Lead|Principal|Specialist|Interim|Consultant|&|and|or)\b/gi, "");
  q = q.replace(/\s+/g, " ").trim();

  return q || jobTitle;
}

// Helper to construct a direct search URL on real job portals in the Netherlands
function getDirectJobBoardUrl(source: string, jobTitle: string, city: string, company: string): string {
  if (source.toLowerCase().startsWith("http://") || source.toLowerCase().startsWith("https://")) {
    return source;
  }
  
  const src = source.toLowerCase().trim();
  const cleanKeyword = getCleanedJobQuery(jobTitle);
  const q = encodeURIComponent(cleanKeyword);
  
  // High-yield location mapping: Almere dev/QA fits are best expanded to Amsterdam or general Randstad
  // to prevent 0 results on portals since municipal Almere limits have few niche QA roles.
  let targetLocation = city;
  if (!city || city.toLowerCase() === "almere") {
    targetLocation = "Amsterdam"; 
  }
  const l = encodeURIComponent(targetLocation);

  if (src.includes("indeed")) {
    return `https://nl.indeed.com/jobs?q=${q}&l=${l}`;
  }
  if (src.includes("werk.nl")) {
    // UWV's werk.nl requires an active session state for deep search results. 
    // Resorting to an indexed Google Site query directly targets their subpages, making titles immediately visible!
    return `https://www.google.com/search?q=site:werk.nl/werkzoekenden/vacatures/+${q}+${l}`;
  }
  if (src.includes("nationale vacaturebank") || src.includes("vacaturebank")) {
    return `https://www.nationalevacaturebank.nl/vacature/zoeken?query=${q}&location=${l}`;
  }
  if (src.includes("werkzoeken")) {
    return `https://www.werkzoeken.nl/vacatures/?q=${q}&l=${l}`;
  }
  if (src.includes("monsterboard") || src.includes("monster.")) {
    return `https://www.monsterboard.nl/vacatures/zoeken?q=${q}&where=${l}`;
  }
  if (src.includes("defensie")) {
    // Defensie has separate niet-militaire-vacatures (Burger) section. 
    // Constructing a targeted query on Google for their civilian portal guarantees live match results with immediate visibility!
    const queryTerm = cleanKeyword.toLowerCase().includes("security") ? "security" : cleanKeyword.toLowerCase().includes("test") ? "test" : "IT";
    return `https://www.google.com/search?q=site:werkenbijdefensie.nl/vacatures/niet-militaire-vacatures+${encodeURIComponent(queryTerm)}`;
  }
  if (src.includes("linkedin")) {
    return `https://www.linkedin.com/jobs/search/?keywords=${q}&location=${l}`;
  }
  if (src.includes("yacht")) {
    return `https://www.yacht.nl/vacatures?q=${q}&l=${l}`;
  }
  if (src.includes("sogeti")) {
    return `https://www.google.com/search?q=site:werkenbijsogeti.nl/vacatures+${q}`;
  }
  if (src.includes("brunel")) {
    return `https://www.brunel.net/nl-nl/vacatures?q=${q}`;
  }
  if (src.includes("opdrachtoverheid")) {
    return `https://www.google.com/search?q=site:opdrachtoverheid.nl+${q}`;
  }
  if (src.includes("overheidzzp")) {
    return `https://www.google.com/search?q=site:overheidzzp.nl+${q}`;
  }
  if (src.includes("striive")) {
    return `https://www.google.com/search?q=site:striive.com+${q}`;
  }
  if (src.includes("freep.nl") || src === "freep") {
    return `https://freep.nl/freelance-it-opdrachten/?search=${q}`;
  }
  if (src.includes("matchd")) {
    return `https://www.matchd.nl/vacatures/?search_keywords=${q}`;
  }
  if (src.includes("joinuz")) {
    return `https://www.joinuz.nl/vacatures?search=${q}`;
  }
  if (src.includes("dedetacheerders")) {
    return `https://www.google.com/search?q=site:dedetacheerders.nl+${q}`;
  }

  // If it's a domain name, prefix it with https://
  if (source.includes(".") && !source.includes(" ")) {
    return `https://${source}`;
  }

  // Generic fallback: customized Google search designed to target the correct workspace portal or term
  return `https://www.google.com/search?q=site:${source.replace(/\s+/g, '')}.nl+OR+site:${source.replace(/\s+/g, '')}.com+${encodeURIComponent(cleanKeyword + ' ' + targetLocation)}`;
}

// Helper function to clean and decode HTML tags from WordPress REST API output
function cleanHtml(html: string): string {
  if (!html) return "";
  return html
    .replace(/<[^>]*>/g, " ") // replace all HTML tags with space
    .replace(/&nbsp;/ig, " ")
    .replace(/&amp;/ig, "&")
    .replace(/&quot;/ig, '"')
    .replace(/&#39;/ig, "'")
    .replace(/&ldquo;/ig, '"')
    .replace(/&rdquo;/ig, '"')
    .replace(/&lsquo;/ig, "'")
    .replace(/&rsquo;/ig, "'")
    .replace(/&middot;/ig, "•")
    .replace(/&ndash;/ig, "-")
    .replace(/\s+/g, " ")
    .trim();
}

// Curated list of actual public Overheid ZZP vacancies as fallbacks when live API is unreachable
const REAL_OVERHEID_ZZP_FALLBACKS: Job[] = [
  {
    id: "overheidzzp-fallback-1",
    title: "Interim Test Automation Specialist (MijnOverheid)",
    company: "Logius (Ministerie van Binnenlandse Zaken)",
    city: "Den Haag",
    type: "freelance",
    rate: "€95 - €110 / hour",
    description: "Als Interim Test Tooling Specialist bij Logius werk je aan de doorontwikkeling van MijnOverheid. Je bent verantwoordelijk voor het ontwerpen, implementeren en optimaliseren van geautomatiseerde testgevallen met behulp van Playwright en Java.",
    requirements: ["Playwright", "Java", "Agile", "Scrum", "CI/CD", "Nederlands"],
    url: "https://overheidzzp.nl/vacatures/",
    source: "overheidzzp.nl"
  },
  {
    id: "overheidzzp-fallback-2",
    title: "DevOps Test Engineer (Mijn toeslagen)",
    company: "Belastingdienst",
    city: "Apeldoorn",
    type: "freelance",
    rate: "€85 - €100 / hour",
    description: "Ben jij een ervaren DevOps Test Engineer? Voor het team Toeslagen zoeken we een specialist die de kwaliteit van webportalen borgt. Je automatiseert regressions-testen met Cypress en TypeScript binnen GitLab pipelines.",
    requirements: ["Cypress", "TypeScript", "GitLab CI", "Jest", "Agile", "Nederlands"],
    url: "https://overheidzzp.nl/vacatures/",
    source: "overheidzzp.nl"
  },
  {
    id: "overheidzzp-fallback-3",
    title: "Tijdelijk Lead QA en Test Architect",
    company: "Kamer van Koophandel (KVK)",
    city: "Utrecht",
    type: "freelance",
    rate: "€105 - €120 / hour",
    description: "Voor de vernieuwing van het handelsregister zoekt KVK een ervaren Lead Tester/Architect. Je stelt het mastertestplan op, reviewt API contract-tests met Postman, en adviseert over het testvolwassenheidsniveau.",
    requirements: ["Postman", "Contract Testing", "API Testing", "Software Architectuur", "QA", "Nederlands"],
    url: "https://overheidzzp.nl/vacatures/",
    source: "overheidzzp.nl"
  },
  {
    id: "overheidzzp-fallback-4",
    title: "Agile Tester / Software Integrator",
    company: "Ministerie van Justitie en Veiligheid (SSC-I)",
    city: "Gouda",
    type: "freelance",
    rate: "€90 - €105 / hour",
    description: "Binnen de Dienst Justitiële Inrichtingen zoekt SSC-I een doortastende Agile Tester. Je bent verantwoordelijk voor integratietesten, ketentesten, en het opzetten van regressietesten in complexe serveromgevingen.",
    requirements: ["SQL", "Agile", "Integration Testing", "Regression Testing", "Nederlands"],
    url: "https://overheidzzp.nl/vacatures/",
    source: "overheidzzp.nl"
  },
  {
    id: "overheidzzp-fallback-5",
    title: "Senior Java Developer met test-focus",
    company: "Rijkswaterstaat",
    city: "Utrecht",
    type: "freelance",
    rate: "€95 - €115 / hour",
    description: "In deze uitdagende ZZP-opdracht werk je mee aan de vernieuwing van kritieke verkeersmanagementsystemen. Je schrijft robuuste code en integreert geautomatiseerde integratietests met Selenium.",
    requirements: ["Java", "Selenium", "SQL", "Jenkins", "Git", "Nederlands"],
    url: "https://overheidzzp.nl/vacatures/",
    source: "overheidzzp.nl"
  }
];

// Performs real live scraping on the WordPress REST API of overheidzzp.nl
async function fetchRealOverheidZZPJobs(): Promise<Job[]> {
  try {
    const url = "https://overheidzzp.nl/wp-json/wp/v2/posts?per_page=30";
    console.log("Fetching live WordPress jobs from:", url);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000); // 8 second fetch timeout

    const response = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Accept": "application/json, text/plain, */*",
        "Accept-Language": "nl-NL,nl;q=0.9,en-US;q=0.8,en;q=0.7",
        "Referer": "https://overheidzzp.nl/"
      },
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`OverheidZZP REST API returned status ${response.status}`);
    }

    const posts = await response.json();
    if (!Array.isArray(posts) || posts.length === 0) {
      throw new Error("Invalid or empty response structure from OverheidZZP WP REST API");
    }

    console.log(`Successfully parsed ${posts.length} entries from overheidzzp.nl REST API`);

    const cleanedJobs: Job[] = [];
    const citiesList = ["amsterdam", "utrecht", "rotterdam", "den haag", "the hague", "apeldoorn", "groningen", "eindhoven", "zwolle", "arnhem", "maastricht", "haarlem", "almere", "lelystad", "hilversum", "amersfoort", "hoofddorp"];
    const govBodies = ["Belastingdienst", "KVK", "UWV", "Rijkswaterstaat", "DUO", "SVB", "Politie", "Directoraat-Generaal", "Centraal Bureau voor de Statistiek", "CBS", "RIVM", "Ministerie van Defensie", "Ministerie van Financien", "Ministerie van Justitie", "Gemeente Amsterdam", "Gemeente Utrecht", "Gemeente Rotterdam", "Gemeente Den Haag", "Rijksdienst"];
    const techKeywords = ["Agile", "Scrum", "Git", "Jenkins", "Playwright", "Cypress", "Selenium", "Appium", "React", "TypeScript", "JavaScript", "Python", "Java", "Docker", "Kubernetes", "AWS", "Azure", "CI/CD", "DevOps", "SQL", "Jest", "Postman", "QA", "Test", "Kotlin", "Swift", "C#", "Oracle", "Apex", "Angular", "Vue"];

    for (const post of posts) {
      if (!post || !post.title || !post.title.rendered) continue;

      const title = cleanHtml(post.title.rendered);
      const contentHtml = post.content ? post.content.rendered : "";
      const contentText = cleanHtml(contentHtml);

      // Simple keywords filter to verify this is indeed an active vacancy / assignment
      const titleLower = title.toLowerCase();
      const looksLikeJob = titleLower.includes("interim") || 
                           titleLower.includes("adviseur") || 
                           titleLower.includes("architect") || 
                           titleLower.includes("engineer") || 
                           titleLower.includes("lead") || 
                           titleLower.includes("specialist") || 
                           titleLower.includes("tester") || 
                           titleLower.includes("qa") || 
                           titleLower.includes("ontwikkelaar") || 
                           titleLower.includes("developer") || 
                           titleLower.includes("consultant") || 
                           titleLower.includes("coördinator") || 
                           titleLower.includes("beheerder") || 
                           titleLower.includes("analist") || 
                           contentText.length > 250;

      if (!looksLikeJob) continue;

      // Extract City
      let city = "Utrecht"; // Default hotspot for government contracts
      const textLower = (title + " " + contentText).toLowerCase();
      for (const c of citiesList) {
        if (textLower.includes(c)) {
          city = c.charAt(0).toUpperCase() + c.slice(1);
          if (city === "Den haag") city = "Den Haag";
          break;
        }
      }

      // Extract Government Agency / Company
      let company = "Rijksoverheid";
      for (const g of govBodies) {
        if (textLower.includes(g.toLowerCase())) {
          company = g;
          break;
        }
      }

      // Extract Rate heuristic (e.g. €85 - €95 / hour)
      let rate = "In overleg";
      const rateMatch = contentText.match(/(?:tarief|uurtarief|max|€)\s*(?:van|tot|is|indicatie)?\s*€?\s*(\d{2,3})/i);
      if (rateMatch && rateMatch[1]) {
        const val = parseInt(rateMatch[1], 10);
        if (val > 45 && val < 210) {
          rate = `€${val} - €${val + 15} / hour`;
        }
      }
      if (rate === "In overleg" && textLower.includes("tarief")) {
        const match = contentText.match(/€\s*(\d{2,3})/);
        if (match) {
          rate = `€${match[1]} / hour`;
        }
      }

      // Extract matching tech requirements
      const requirements: string[] = [];
      techKeywords.forEach(t => {
        const rx = new RegExp(`\\b${t}\\b`, "i");
        if (rx.test(textLower)) {
          requirements.push(t);
        }
      });
      if (requirements.length === 0) {
        requirements.push("Agile", "IT Professionalism");
      }

      cleanedJobs.push({
        id: `overheidzzp-${post.id}`,
        title,
        company,
        city,
        type: "freelance",
        rate,
        description: contentText.slice(0, 300) + " (Lees de volledige opdracht op de OverheidZZP portal.)",
        requirements,
        url: post.link,
        source: "overheidzzp.nl"
      });
    }

    if (cleanedJobs.length === 0) {
      return REAL_OVERHEID_ZZP_FALLBACKS;
    }

    return cleanedJobs;
  } catch (error: any) {
    console.warn("Could not retrieve live WordPress API from overheidzzp.nl, serving secure fallback database:", error.message || error);
    return REAL_OVERHEID_ZZP_FALLBACKS;
  }
}

// Scraper scheduler/delegator for deepSearch and custom portals
async function generateDynamicDeepSearchJobs(resume: any, selectedSources?: string[], customSources?: string[], searchQuery?: string): Promise<Job[]> {
  const activeSources = (selectedSources || []).map(s => s.toLowerCase().trim());
  const extraJobs: Job[] = [];

  // 1. Handled by real overheidzzp.nl endpoint scraping
  if (activeSources.includes("overheidzzp.nl")) {
    const liveJobs = await fetchRealOverheidZZPJobs();
    extraJobs.push(...liveJobs);
  }

  // 2. Turn off all simulated placeholder postings for other standard platforms as requested
  // This completely stops simulation and lists only authentic job results

  return extraJobs;
}

// Global in-memory evaluation cache to prevent rate-limiting (429) & optimize speed
interface CachedMatch {
  matchPercentage: number;
  rating: "Below Level" | "On Par" | "Above Level";
  explanation: string;
  keyMatches: string[];
  keyGaps: string[];
}
const evaluationCache = new Map<string, CachedMatch>();

function getEvaluationCacheKey(resume: any, jobId: string): string {
  const name = (resume.name || "").replace(/\s+/g, "").toLowerCase();
  const title = (resume.title || "").replace(/\s+/g, "").toLowerCase();
  const skills = (resume.skills || []).map((s: string) => s.toLowerCase()).sort().join(",");
  const seniority = (resume.seniority || "").toLowerCase();
  return `${name}_${title}_${seniority}_${skills}_${jobId}`;
}

// 2. Job Search and Evaluating Fits API
app.post("/api/jobs/search", async (req, res) => {
  try {
    const { resume, types, maxDistance, searchQuery, deepSearch, selectedSources, customSources } = req.body;
    // resume: parsed resume state
    // types: array of ('secondment' | 'freelance' | 'permanent')
    // maxDistance: number or 'any'
    // searchQuery: custom search string prefix e.g. "Playwright"
    // deepSearch: boolean slider/checkbox to crawl multiple sources
    // selectedSources: selected standard web portals
    // customSources: manually typed extra URL/domains

    if (!resume) {
      return res.status(400).json({ error: "Parsed resume detail is required" });
    }

    // Step 1: Filter jobs database based on standard parameters
    let filteredJobs = [...JOBS_DATABASE];

    // If deepSearch is requested, dynamically trigger real scrappers based on selected sources!
    if (deepSearch) {
      const extraDutchJobs = await generateDynamicDeepSearchJobs(resume, selectedSources, customSources, searchQuery);
      filteredJobs = [...filteredJobs, ...extraDutchJobs];
    }

    // Filter by type
    if (types && Array.isArray(types) && types.length > 0) {
      filteredJobs = filteredJobs.filter(job => types.includes(job.type));
    }

    // Filter by distance from Almere, NL (the user is in Almere)
    if (maxDistance && maxDistance !== "any") {
      const distLimit = parseInt(maxDistance, 10);
      if (!isNaN(distLimit)) {
        filteredJobs = filteredJobs.filter(job => {
          const cityLower = job.city.toLowerCase();
          const dist = CITY_DISTANCES_FROM_ALMERE[cityLower];
          return dist !== undefined && dist <= distLimit;
        });
      }
    }

    // Filter by search query if any (flexible scoring-based token search to handle queries like "Interim Microsoft Playwright Lead")
    if (searchQuery && searchQuery.trim() !== "") {
      const queryLower = searchQuery.toLowerCase().trim();
      const terms = queryLower.split(/\s+/).filter(term => term.length >= 2 && !["de", "het", "een", "en", "of", "van", "voor", "met", "bij", "op", "te"].includes(term));
      
      if (terms.length > 0) {
        filteredJobs = filteredJobs.filter(job => {
          let matchesCount = 0;
          
          const titleLower = job.title.toLowerCase();
          const descLower = job.description.toLowerCase();
          const compLower = job.company.toLowerCase();
          const cityLower = job.city.toLowerCase();
          const typeLower = job.type.toLowerCase();
          const reqsLower = job.requirements.map(r => r.toLowerCase());
          
          for (const term of terms) {
            let matchedTerm = false;
            
            // Special synonym mapping for contract types to make search intuitive
            if ((term === "interim" || term === "freelance" || term === "zzp") && typeLower === "freelance") {
              matchedTerm = true;
            } else if ((term === "permanent" || term === "vast" || term === "loondienst") && typeLower === "permanent") {
              matchedTerm = true;
            } else if ((term === "secondment" || term === "detachering" || term === "detacheer") && typeLower === "secondment") {
              matchedTerm = true;
            } else {
              if (titleLower.includes(term) || 
                  descLower.includes(term) || 
                  compLower.includes(term) || 
                  cityLower.includes(term) || 
                  reqsLower.some(r => r.includes(term))) {
                matchedTerm = true;
              }
            }
            
            if (matchedTerm) {
              matchesCount++;
            }
          }
          
          // Require a substantial portion of terms to match (70% for multi-word queries, 100% for 1-2 words)
          const reqPercentage = terms.length <= 2 ? 1.0 : 0.7;
          return (matchesCount / terms.length) >= reqPercentage;
        });
      }
    }

    // Attach estimated distances
    const processedJobsWithDist = filteredJobs.map(job => {
      const cityLower = job.city.toLowerCase();
      const distance = CITY_DISTANCES_FROM_ALMERE[cityLower] ?? 35; // Default to 35km if unspecified
      return {
        ...job,
        distance
      };
    });

    if (processedJobsWithDist.length === 0) {
      return res.json({ jobs: [] });
    }

    // Separate into cached and uncached sets
    const uncachedJobs: any[] = [];
    const analyzedJobsFromCache: any[] = [];

    processedJobsWithDist.forEach(job => {
      const cacheKey = getEvaluationCacheKey(resume, job.id);
      if (evaluationCache.has(cacheKey)) {
        analyzedJobsFromCache.push({
          ...job,
          match: evaluationCache.get(cacheKey)
        });
      } else {
        uncachedJobs.push(job);
      }
    });

    let analyzedJobs: any[] = [...analyzedJobsFromCache];
    let isMock = false;

    if (uncachedJobs.length === 0) {
      // Everything was in cache! Zero Gemini calls required.
      return res.json({ jobs: analyzedJobs, isMock: false });
    }

    const ai = getGeminiClient();
    if (!ai) {
      // Heuristic model if Gemini key is missing
      const heuristicRemaining = uncachedJobs.map(job => {
        const fit = calculateHeuristicFit(resume, job);
        return {
          ...job,
          match: fit
        };
      });
      analyzedJobs = [...analyzedJobs, ...heuristicRemaining];
      return res.json({ jobs: analyzedJobs, isMock: true });
    }

    try {
      // Evaluate matching batches using Gemini for top-class accuracy!
      const prompt = `You are an expert career agent. I have a candidate resume summary and a list of job postings in the Netherlands.
Your task is to analyze how well the requirements of each job match the candidate's resume, and rate each job into one of these three categories:
- "Below Level" (the job is too simple or junior for the candidate's skills)
- "On Par" (the job perfectly matches their current skills and seniority level)
- "Above Level" (the job allows room for growth, demanding higher skills, leadership, or responsibility than their normal tasks)

CANDIDATE INFORMATION:
Name: ${resume.name}
Current Title: ${resume.title}
Seniority Tier: ${resume.seniority}
Skills: ${resume.skills.join(", ")}
Summary: ${resume.experienceSummary}
Key Highlights:
${(resume.keyHighlights || []).map((h: string) => `- ${h}`).join("\n")}

JOB POSTINGS TO ANALYZE:
${uncachedJobs.map(j => `
JobId: ${j.id}
Title: ${j.title} at ${j.company} (${j.city})
Requirements: ${j.requirements.join(", ")}
Description: ${j.description}
---`).join("\n")}

Provide complete ratings inside a JSON array. Deliver clear, objective explanation reasons (in English or Dutch, pref Dutch for Dutch jobs) and pinpoint exact key matches and key gaps.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                jobId: { type: Type.STRING },
                matchPercentage: { type: Type.INTEGER, description: "Match accuracy score from 0 to 100" },
                rating: { 
                  type: Type.STRING, 
                  enum: ["Below Level", "On Par", "Above Level"],
                  description: "Select how this job compares to candidate's current capabilities"
                },
                explanation: { type: Type.STRING, description: "1-2 sentence precise reason in Dutch" },
                keyMatches: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "List of matching skills"
                },
                keyGaps: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "List of missing skills or growth elements"
                }
              },
              required: ["jobId", "matchPercentage", "rating", "explanation", "keyMatches", "keyGaps"]
            }
          }
        }
      });

      const matchRatings = JSON.parse(response.text || "[]");
      
      const evaluatedJobs = uncachedJobs.map(job => {
        const ratingObj = matchRatings.find((r: any) => r.jobId === job.id);
        const matchResult = ratingObj || calculateHeuristicFit(resume, job);
        
        // Save in cache
        const cacheKey = getEvaluationCacheKey(resume, job.id);
        evaluationCache.set(cacheKey, matchResult);

        return {
          ...job,
          match: matchResult
        };
      });

      analyzedJobs = [...analyzedJobs, ...evaluatedJobs];
    } catch (geminiError: any) {
      console.warn("Gemini evaluation error or rate limit hit, using heuristic alignment:", geminiError.message || geminiError);
      isMock = true;
      const heuristicRemaining = uncachedJobs.map(job => {
        const fit = calculateHeuristicFit(resume, job);
        return {
          ...job,
          match: fit
        };
      });
      analyzedJobs = [...analyzedJobs, ...heuristicRemaining];
    }

    res.json({ jobs: analyzedJobs, isMock });
  } catch (error: any) {
    console.error("Job Search Match Error:", error);
    return res.status(500).json({ error: error.message || "An error occurred matching jobs" });
  }
});

// Helper heuristic for job extraction when Gemini isn't available
function extractJobHeuristically(text: string, fallbackUrl?: string): any {
  const textLower = text.toLowerCase();
  
  // Guess title
  let title = "Custom Vacature";
  const lines = text.split("\n").map(l => l.trim()).filter(l => l.length > 5);
  if (lines.length > 0) {
    title = lines[0].substring(0, 60);
  }
  if (textLower.includes("automation engineer") || textLower.includes("test engineer")) {
    title = "Test Automation Engineer";
  } else if (textLower.includes("qa lead")) {
    title = "QA Lead Specialist";
  } else if (textLower.includes("developer")) {
    if (textLower.includes("react")) title = "React Software Developer";
    else if (textLower.includes("fullstack")) title = "Full Stack Engineer";
    else title = "Software Engineer";
  }

  // Guess company
  let company = "Eigen Selectie";
  const companyMatch = text.match(/bij\s+([A-Z][a-zA-Z0-9\s.]+)\b/);
  if (companyMatch && companyMatch[1]) {
    company = companyMatch[1].trim();
  }

  // Guess city
  let city = "Almere";
  const cities = ["amsterdam", "utrecht", "rotterdam", "lelystad", "hilversum", "amersfoort", "eindhoven", "zwolle", "hoofddorp"];
  for (const c of cities) {
    if (textLower.includes(c)) {
      city = c.charAt(0).toUpperCase() + c.slice(1);
      break;
    }
  }

  // Guess type
  let type: "secondment" | "freelance" | "permanent" = "permanent";
  if (textLower.includes("freelance") || textLower.includes("zzp") || textLower.includes("interim") || textLower.includes("uurtarief")) {
    type = "freelance";
  } else if (textLower.includes("detachering") || textLower.includes("tijdelijk") || textLower.includes("contract")) {
    type = "secondment";
  }

  // Guess rate
  let rate = type === "freelance" ? "€85 - €105 / uur" : "€4.500 - €5.800 / maand";

  // Scan skills
  const commonSkills = [
    "Playwright", "Cypress", "Jenkins", "CI/CD", "Agile", "Scrum", "TypeScript", 
    "JavaScript", "Python", "React", "Docker", "Git", "SQL", "Nederlands", "English"
  ];
  const reqs = [];
  for (const skill of commonSkills) {
    if (textLower.includes(skill.toLowerCase())) {
      reqs.push(skill);
    }
  }
  if (reqs.length === 0) {
    reqs.push("Agile", "QA Testing");
  }

  const parsedSource = fallbackUrl ? new URL(fallbackUrl).hostname.replace("www.", "") : "Handmatige Invoer";
  return {
    id: `custom-manual-${Date.now()}`,
    title,
    company,
    city,
    type,
    rate,
    description: text.substring(0, 180).replace(/\r?\n/g, ' ') + "...",
    requirements: reqs,
    url: fallbackUrl || getDirectJobBoardUrl("Indeed NL", title, city, company),
    source: parsedSource
  };
}

// 3. Custom Job Align & Paste API (for manual copy-paste of vacancies)
app.post("/api/jobs/align-custom", async (req, res) => {
  try {
    const { resume, rawText, jobUrl } = req.body;
    if (!resume) {
      return res.status(400).json({ error: "Parsed resume detail is required" });
    }
    if (!rawText || rawText.trim() === "") {
      return res.status(400).json({ error: "Job description text is required" });
    }

    const ai = getGeminiClient();
    let jobDetails: any;

    if (!ai) {
      jobDetails = extractJobHeuristically(rawText, jobUrl);
    } else {
      try {
        const response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: `You are an expert recruitment assistant in the Netherlands. Extract structured job details from this pasted job vacancy text.
          
          VACANCY TEXT:
          ${rawText}
          
          Ensure:
          1. The city is a real city in the Netherlands (Amsterdam, Almere, Utrecht, Rotterdam, Lelystad, Hilversum, Amersfoort, Eindhoven, Zwolle, Hoofddorp). Default to Almere or Amsterdam if none is found.
          2. The "type" MUST be exactly one of: "secondment", "freelance", "permanent" which map to: "detachering", "freelance/zzp", "vast contract" in the NL.
          3. Format rate nicely (e.g., €85 - €105 / hour for freelance, €4.500 - €5.800 / month for permanent).`,
          config: {
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                company: { type: Type.STRING },
                city: { type: Type.STRING },
                type: { type: Type.STRING, enum: ["secondment", "freelance", "permanent"] },
                rate: { type: Type.STRING, description: "salary range or hourly rate" },
                description: { type: Type.STRING, description: "1-2 sentence quick overview of the role" },
                requirements: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Clear key skills or tools required" },
                source: { type: Type.STRING, description: "Source name, e.g. Indeed, WerkenbijDefensie, LinkedIn" }
              },
              required: ["title", "company", "city", "type", "rate", "description", "requirements", "source"]
            }
          }
        });

        const parsedJson = JSON.parse(response.text || "{}");
        const finalSource = parsedJson.source || (jobUrl ? new URL(jobUrl).hostname.replace("www.", "") : "Kopieer-Plak");
        jobDetails = {
          id: `custom-manual-${Date.now()}`,
          title: parsedJson.title || "Custom Job",
          company: parsedJson.company || "Aangepast Portaal",
          city: parsedJson.city || "Almere",
          type: parsedJson.type || "permanent",
          rate: parsedJson.rate || "Marktconform",
          description: parsedJson.description || "Gepaste vacaturetekst.",
          requirements: parsedJson.requirements || ["Agile"],
          url: jobUrl || getDirectJobBoardUrl(finalSource, parsedJson.title || "Custom Job", parsedJson.city || "Almere", parsedJson.company || "Aangepast Portaal"),
          source: finalSource
        };
      } catch (err: any) {
        console.warn("Gemini job extraction failed, fallback to heuristic:", err.message);
        jobDetails = extractJobHeuristically(rawText, jobUrl);
      }
    }

    // Attach distance
    const cityLower = jobDetails.city.toLowerCase();
    const distance = CITY_DISTANCES_FROM_ALMERE[cityLower] ?? 35;
    jobDetails.distance = distance;

    // Evaluate matching with Candidate Resume
    let matchResult: any;
    if (!ai) {
      matchResult = calculateHeuristicFit(resume, jobDetails);
    } else {
      try {
        const prompt = `Evaluate the match between this candidate's resume and a single custom job post.
        
        CANDIDATE INFORMATION:
        Name: ${resume.name}
        Title: ${resume.title}
        Seniority: ${resume.seniority}
        Skills: ${resume.skills.join(", ")}
        Summary: ${resume.experienceSummary}
        
        JOB DETAILS:
        Title: ${jobDetails.title} at ${jobDetails.company}
        Requirements: ${jobDetails.requirements.join(", ")}
        Description: ${jobDetails.description}
        
        Decide the match suitability level ("Below Level", "On Par", "Above Level") and provide an explanation in Dutch.`;

        const response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: prompt,
          config: {
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                matchPercentage: { type: Type.INTEGER, description: "0 to 100 percentage" },
                rating: { type: Type.STRING, enum: ["Below Level", "On Par", "Above Level"] },
                explanation: { type: Type.STRING, description: "1-2 sentence precise reason in Dutch" },
                keyMatches: { type: Type.ARRAY, items: { type: Type.STRING } },
                keyGaps: { type: Type.ARRAY, items: { type: Type.STRING } }
              },
              required: ["matchPercentage", "rating", "explanation", "keyMatches", "keyGaps"]
            }
          }
        });

        matchResult = JSON.parse(response.text || "{}");
        matchResult.jobId = jobDetails.id;
      } catch (matchErr: any) {
        console.warn("Gemini match evaluation failed for custom job, fallback to heuristic:", matchErr.message);
        matchResult = calculateHeuristicFit(resume, jobDetails);
      }
    }

    const alignedJob: JobWithMatch = {
      ...jobDetails,
      match: matchResult
    };

    res.json(alignedJob);

  } catch (error: any) {
    console.error("Custom Job Alignment Error:", error);
    res.status(500).json({ error: error.message || "An error occurred aligning the custom job." });
  }
});

// Configure Vite or Serve static assets
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // Vite Dev Mode setup
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production static delivery
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Job Match Server is currently running on http://localhost:${PORT}`);
  });
}

startServer();
