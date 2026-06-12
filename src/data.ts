export interface ParsedResume {
  name: string;
  title: string;
  location: string;
  seniority: string;
  skills: string[];
  experienceSummary: string;
  keyHighlights: string[];
}

export const DEFAULT_MARTIJN_RESUME_TEXT = `Curriculum Vitae
Naam: Martijn Helderman
Functie: Test Automation Expert
Woonplaats: ALMERE, NL

Introductie:
Ik ben een ervaren technische test engineer met meer dan acht jaar ervaring in zowel profit- als semi-non profitomgevingen. Mijn kracht ligt in het combineren van technische diepgang met een proactieve en verbindende houding. Ik werk graag samen met ontwikkelaars, denk mee in het ontwikkelproces en lever vanuit testautomatisering een directe bijdrage aan kwaliteit, stabiliteit en snelheid. Collega's omschrijven mij als iemand die eigenaarschap toont, initiatief neemt en makkelijk schakelt binnen complexe organisaties.

In mijn meest recente opdracht bij de NVWA acteer ik niet alleen als technisch testautomatiseerder, maar ook als strategisch adviseur op het gebied van softwarekwaliteit. Ik breng complexe uitdagingen, zoals technische schuld en de risico's van legacy-migraties, proactief en helder in kaart voor zowel development als het management. Door de vinger op de zere plek te leggen, creëer ik draagvlak voor structurele verbeteringen en streef ik ernaar om het gehele ontwikkel- en refinementproces naar een hoger volwassenheidsniveau te tillen.

Deze strategische en analytische blik vul ik aan met sterke, hands-on technische vaardigheden. Een goed voorbeeld hiervan is mijn voorgaande rol bij de Politie, waar ik verantwoordelijk was voor het testen van de bedrijfskritische MEOS-app voor tienduizenden agenten. Ik implementeerde hier zelfstandig Appium en nam het voortouw in de complexe migratie van Cypress naar Playwright. Door het opzetten van een overtuigende Proof of Concept en nauwe afstemming met infrastructuur en diverse teams, wist ik succesvol innovatie te stimuleren. Mijn werk kenmerkt zich dan ook door technische precisie, samenwerking over teamgrenzen heen en een duidelijke focus op toekomstbestendigheid.

Vaardigheden:
- Testautomatisering
- Agile methode
- Atlassian Jira
- Bitbucket
- End-to-end-oplossingen
- Git
- Jenkins
- Ketentesten
- Samenwerking
- Test data
- Appium
- CICD
- Docker
- Microsoft Playwright
- Oracle APEX
- Postman
- Procesverbetering
- Regressietesten
- Robot Framework
- JavaScript

Professionele Ervaring:
11/2025 - NVWA (Test Automatiseerder / QA Consultant)
Binnen de NVWA was ik verantwoordelijk voor de testautomatisering en kwaliteitsborging van het bedrijfskritische VGC-systeem (Veterinaire Grenscontroles). Ik heb het testframework (Robot Framework i.c.m. Playwright) sterk geprofessionaliseerd. Om de afhankelijkheid van statische data op te lossen, ontwierp ik een 'Data on Demand'-patroon waarbij scripts autonoom schone testdossiers uit de database selecteren.

06/2021 – 06/2025 - Politie (Test Automatiseerder)
Binnen het MEOS DevOps-team van de Politie vervul ik de rol van testautomatiseerder. Ik werk aan de MEOS-app (Mobiel Effectiever Op Straat), een mobiele applicatie die dagelijks door circa 40.000 politieagenten en rechercheurs wordt gebruikt. Migratie van AngularJS naar Angular, en van Cypress naar Playwright.

01/2019 – 04/2021 - 24i UNIT MEDIA B.V. (QA Engineer)
Werken aan streamingapplicaties voor klanten zoals NPO, NLziet en CHL. Verantwoordelijk voor functioneel testen, black-box testen en opzetten Robot Framework automatisering.

01/2016 – 12/2018 - Proimpact NCCW (Agile Test Engineer)
Automatisering binnen de woningcorporaties voor web- en Umbraco-applicaties.

01/2011 – 12/2015 - BAS Group (Technical Support Engineer)
Technische ondersteuning aan klanten van MyCom, iCentre, Dixons en Guido. Troubleshoot pc-problemen en hardware.`;

export const DEFAULT_MARTIJN_PARSED: ParsedResume = {
  name: "Martijn Helderman",
  title: "Test Automation Expert",
  location: "Almere, NL",
  seniority: "Senior QA / Expert",
  skills: [
    "Testautomatisering",
    "Microsoft Playwright",
    "Robot Framework",
    "Cypress",
    "Appium",
    "Oracle APEX",
    "Oracle Database",
    "Git",
    "Jenkins",
    "Postman",
    "Agile",
    "CICD",
    "Docker",
    "JavaScript",
    "Python",
    "Ketentesten",
    "Procesverbetering"
  ],
  experienceSummary: "Technische testengineer met meer dan 8 jaar ervaring. Sterk in het verbinden van testautomatisering met strategisch advies over technische schuld en procesverbetering (NVWA, Politie). Specialist in Playwright, Appium en Robot Framework.",
  keyHighlights: [
    "Leidde de strategische migratie van Cypress naar Playwright voor de MEOS-app bij Politie NL.",
    "Ontwierp een 'Data on Demand' patroon in Robot Framework & Playwright bij de NVWA.",
    "Geïntegreerde mobiele testsuite met Appium in CI/CD pipelines.",
    "Bewezen track record in kwaliteitsborging op Oracle APEX frameworks."
  ]
};
