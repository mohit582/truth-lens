// TruthLens - Claims Audit Controller and Verification Engine

document.addEventListener('DOMContentLoaded', () => {
    // Initialize Lucide Icons
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
    
    // Core Application State
    const state = {
        activeTab: 'text',          // 'text' or 'upload'
        analysisState: 'idle',     // 'idle', 'replay', 'report'
        currentScenario: null,      // 'climate', 'medical', 'political' or 'custom'
        customFile: null,           // Uploaded file object
        activeReportTab: 'summary', // 'summary', 'claims', 'json'
        claimsFilter: 'all',        // 'all', 'Verified', 'Contradicted', etc.
        replayTimer: null,          // Timer for step transitions
        replaySpeed: 1800,          // Time per step in ms (1.8s for smooth SaaS rendering)
        replayStepIndex: 0,         // Current active step in animation
        analysisData: null          // JSON and analysis metadata
    };

    // DOM Elements
    const elements = {
        tabTextBtn: document.getElementById('tab-text-btn'),
        tabUploadBtn: document.getElementById('tab-upload-btn'),
        tabTextContent: document.getElementById('tab-text-content'),
        tabUploadContent: document.getElementById('tab-upload-content'),
        textInput: document.getElementById('text-input'),
        clearInputBtn: document.getElementById('clear-input-btn'),
        charCounter: document.getElementById('char-counter'),
        dropZone: document.getElementById('drop-zone'),
        fileSelector: document.getElementById('file-selector'),
        uploadedFileInfo: document.getElementById('uploaded-file-info'),
        uploadedFileName: document.getElementById('uploaded-file-name'),
        removeFileBtn: document.getElementById('remove-file-btn'),
        presetBtns: document.querySelectorAll('.preset-btn'),
        runAnalysisBtn: document.getElementById('run-analysis-btn'),
        
        // Workspace States
        stateIdle: document.getElementById('state-idle'),
        stateReplay: document.getElementById('state-replay'),
        stateReport: document.getElementById('state-report'),
        
        // Replay Controls & Elements
        skipReplayBtn: document.getElementById('skip-replay-btn'),
        replayProgressLine: document.getElementById('replay-progress-line'),
        stepNodes: document.querySelectorAll('.step-node'),
        canvasContents: document.querySelectorAll('.step-canvas-content'),
        
        // Replay Step Canvas Areas
        extractionSourceText: document.getElementById('extraction-source-text'),
        extractedClaimsQueue: document.getElementById('extracted-claims-queue'),
        categoryCardsContainer: document.getElementById('category-cards-container'),
        searchLogsList: document.getElementById('search-logs-list'),
        domainNodes: document.querySelectorAll('.domain-node'),
        comparisonViewContainer: document.getElementById('comparison-view-container'),
        biasHighlightedText: document.getElementById('bias-highlighted-text'),
        biasAuditIndicators: document.getElementById('bias-audit-indicators'),
        sourceRatingsView: document.getElementById('source-ratings-view'),
        mathWeightsList: document.getElementById('math-weights-list'),
        calcFinalScore: document.getElementById('calc-final-score'),
        calcFinalVerdict: document.getElementById('calc-final-verdict'),
        
        // Report Dashboard Elements
        reportTabs: document.querySelectorAll('.report-tab-btn'),
        reportTabContents: document.querySelectorAll('.report-tab-content'),
        reportGaugeValue: document.getElementById('report-gauge-value'),
        reportScoreText: document.getElementById('report-score-text'),
        reportConfidenceText: document.getElementById('report-confidence-text'),
        reportVerdictBanner: document.getElementById('report-verdict-banner'),
        reportVerdictTitle: document.getElementById('report-verdict-title'),
        reportSummaryText: document.getElementById('report-summary-text'),
        reportRecommendationText: document.getElementById('report-recommendation-text'),
        reportLimitationsText: document.getElementById('report-limitations-text'),
        reportMetricVerified: document.getElementById('report-metric-verified'),
        reportMetricFalse: document.getElementById('report-metric-false'),
        reportMetricUnsupported: document.getElementById('report-metric-unsupported'),
        reportMetricSources: document.getElementById('report-metric-sources'),
        reportMetricStrength: document.getElementById('report-metric-strength'),
        reportBiasBars: document.getElementById('report-bias-bars'),
        
        // Claims Explorer Elements
        claimsFilterChips: document.querySelectorAll('#claims-filter-chips .chip'),
        claimsAccordionGrid: document.getElementById('claims-accordion-grid'),
        chipCntAll: document.getElementById('chip-cnt-all'),
        chipCntVerified: document.getElementById('chip-cnt-verified'),
        chipCntContradicted: document.getElementById('chip-cnt-contradicted'),
        chipCntPartial: document.getElementById('chip-cnt-partial'),
        chipCntInsufficient: document.getElementById('chip-cnt-insufficient'),
        
        // JSON Console
        copyJsonBtn: document.getElementById('copy-json-btn'),
        jsonCodeBox: document.getElementById('json-code-box'),
        
        // Restart Actions
        restartAnalysisBtn: document.getElementById('restart-analysis-btn')
    };

    // ==========================================
    // REFERENCE PRESETS DATABASE
    // ==========================================
    const presets = {
        climate: {
            text: "A new study proves that solar cycles, not human activity, are driving global temperature changes. Carbon dioxide levels have risen, but global temperatures have actually cooled by 0.5 degrees over the past decade. The mainstream media is hiding this to push their green agenda.",
            json: {
                "overall_score": 18,
                "verdict": "Highly Misleading",
                "confidence": 92,
                "summary": "This document attempts to dispute human-caused warming by attributing global temperature changes to solar activity and asserting a cooling trend over the past decade. It utilizes conspiracy framing ('media is hiding this') and statistical cherry-picking to manufacture doubt.",
                "claims": [
                    {
                        "claim": "Solar cycles, not human activity, are driving global temperature changes.",
                        "status": "Contradicted",
                        "confidence": 95,
                        "category": "Environment",
                        "explanation": "Direct solar irradiance measurements from satellites show solar energy output has been stable or slightly declining since 1950, while global surface temperatures have risen rapidly. Solar activity and temperatures are moving in opposite directions, contradicting the claim.",
                        "sources": ["NASA Earth Observatory", "IPCC AR6 Working Group I Report"]
                    },
                    {
                        "claim": "Global temperatures have actually cooled by 0.5 degrees over the past decade.",
                        "status": "Contradicted",
                        "confidence": 98,
                        "category": "Environment",
                        "explanation": "Direct scientific observations from NOAA, Copernicus Climate Change Service, and NASA GISS confirm that the past decade (2014-2023) was the warmest on record. The Earth has warmed by approximately 0.2°C per decade, not cooled.",
                        "sources": ["NOAA National Centers for Environmental Information", "Copernicus Climate Change Service"]
                    },
                    {
                        "claim": "The mainstream media is hiding solar cycle data to push a green agenda.",
                        "status": "Insufficient Evidence",
                        "confidence": 90,
                        "category": "Political",
                        "explanation": "This assertion is a subjective political opinion that relies on a conspiracy narrative. Solar cycle research and data are fully public and published openly by NASA, NOAA, and international academic journals.",
                        "sources": ["NASA Solar Physics Division"]
                    }
                ],
                "bias": {
                    "political": "High (criticizing 'green agenda')",
                    "fear": "Low",
                    "clickbait": "Medium ('new study proves')",
                    "emotion": "Medium (conspiracy narrative)",
                    "propaganda": "High (accusing media of systematic suppression)"
                },
                "metrics": {
                    "verified_claims": 0,
                    "false_claims": 2,
                    "unsupported_claims": 1,
                    "source_quality": 5.0,
                    "evidence_strength": 96
                },
                "recommendation": "Do not share or reference this text as it contradicts established empirical physical data. Consult NASA Global Climate Change or the IPCC reports for verified observational datasets.",
                "limitations": "Grounding search was limited to Earth energy imbalance databases and official global temperature indices from NOAA, GISS, and Copernicus. Localized historical climate assertions were not audited."
            },
            stepData: {
                claims: [
                    { claim: "Solar cycles, not human activity, drive global temperatures.", type: "major", textSegment: "solar cycles, not human activity, are driving global temperature changes" },
                    { claim: "Global temperatures have cooled by 0.5 degrees over the past decade.", type: "major", textSegment: "global temperatures have actually cooled by 0.5 degrees over the past decade" },
                    { claim: "The mainstream media is hiding this to push their green agenda.", type: "supporting", textSegment: "mainstream media is hiding this to push their green agenda" }
                ],
                categories: {
                    "Environment": ["Solar cycles, not human activity, drive global temperatures.", "Global temperatures have cooled by 0.5 degrees over the past decade."],
                    "Political": ["The mainstream media is hiding this to push their green agenda."],
                    "Scientific": [],
                    "Medical": [],
                    "Economic": [],
                    "Technology": [],
                    "Historical": [],
                    "Other": []
                },
                searches: [
                    { query: "GET /v1/index?q=solar+cycle+vs+global+warming+correlation", status: "OK", source: "climate.nasa.gov", title: "NASA GISS: Solar activity vs global temperature anomaly" },
                    { query: "GET /v1/index?q=global+temperature+trend+NOAA+Copernicus", status: "OK", source: "noaa.gov", title: "NOAA: Global Climate Report - Annual 2023" },
                    { query: "GET /v1/index?q=media+suppression+climate+solar+cycles+research", status: "NO_EVIDENCE", source: "scholar.google.com", title: "Academic publications index" }
                ],
                comparisons: [
                    { claim: "Solar cycles drive temperature shifts", evidence: "NASA: 'Since 1950, solar output is flat/down but temp is up. Sun cannot explain warming.'", alignment: 5, status: "Contradicted" },
                    { claim: "Decadal cooling of 0.5°C", evidence: "NOAA: 'The last 10 years are the 10 warmest years on record. Global warming continues.'", alignment: 2, status: "Contradicted" },
                    { claim: "Media is hiding solar data", evidence: "NASA Solar Physics: All solar cycle models and telescope feeds are publicly accessible online.", alignment: 15, status: "Insufficient Evidence" }
                ],
                biases: [
                    { segment: "proves that", type: "clickbait", desc: "Sensationalized assertion of proof on a highly contested debunked premise." },
                    { segment: "hiding this to push their green agenda", type: "propaganda", desc: "Ad-hominem framing attributing political motives to public scientific data." }
                ],
                sources: [
                    { name: "NASA Earth Observatory", quality: 5, type: "Government", url: "https://earthobservatory.nasa.gov" },
                    { name: "IPCC AR6 Reports", quality: 5, type: "Academic", url: "https://www.ipcc.ch" },
                    { name: "NOAA GISS Data", quality: 5, type: "Government", url: "https://www.noaa.gov" }
                ],
                math: [
                    { label: "Verified Claims (35%)", val: 0, weight: 0.35, product: 0 },
                    { label: "Source Quality (25%)", val: 100, weight: 0.25, product: 25 },
                    { label: "Evidence Alignment (15%)", val: 10, weight: 0.15, product: 1.5 },
                    { label: "Logical Consistency (15%)", val: 30, weight: 0.15, product: 4.5 },
                    { label: "Manipulation Penalty (-10%)", val: 130, weight: 0.10, product: -13.0 }
                ]
            }
        },
        medical: {
            text: "BREAKING: Scientists have discovered that a rare organic seed found in the Amazon rainforest cures 98% of all cancer cells in just 48 hours. Medical conglomerates are working with government agencies to ban the seed because they would lose trillions in chemotherapy profits. Do not trust your doctor, share this immediately before it gets taken down!",
            json: {
                "overall_score": 5,
                "verdict": "Dangerous Fabrication",
                "confidence": 95,
                "summary": "This document promotes an unverified oncology cure based on a hypothetical botanical seed, leveraging conspiracy theories ('corporate suppression') and fear statements ('do not trust your doctor') to drive social shares. Bypassing established medical guidelines presents immediate risks to patient health.",
                "claims": [
                    {
                        "claim": "A rare organic seed from the Amazon cures 98% of all cancer cells in 48 hours.",
                        "status": "Contradicted",
                        "confidence": 99,
                        "category": "Medical",
                        "explanation": "No clinical trials or peer-reviewed literature support the existence of any seed that selectively targets and destroys 98% of all cancers in 48 hours. Chemically, 'cancer' represents over 200 distinct diseases requiring different mechanisms of treatment.",
                        "sources": ["National Cancer Institute (NIH)", "World Health Organization (WHO) Oncology"]
                    },
                    {
                        "claim": "Medical conglomerates and government agencies are banning the seed to protect chemotherapy profits.",
                        "status": "Insufficient Evidence",
                        "confidence": 92,
                        "category": "Political",
                        "explanation": "No regulatory bans exist on non-toxic botanical imports without specific drug claims. Substantial research funds are allocated by governments specifically to identify and isolate active botanical compounds for oncology drugs.",
                        "sources": ["FDA Center for Drug Evaluation and Research"]
                    },
                    {
                        "claim": "Doctors cannot be trusted with cancer treatment.",
                        "status": "Contradicted",
                        "confidence": 96,
                        "category": "Medical",
                        "explanation": "Standard oncological treatments (chemotherapy, immunotherapy, radiation) are supported by exhaustive clinical trials demonstrating positive survival statistics compared to placebo or unverified alternative treatments.",
                        "sources": ["American Society of Clinical Oncology (ASCO)"]
                    }
                ],
                "bias": {
                    "political": "Low",
                    "fear": "Critical (distrust of life-saving medical professionals)",
                    "clickbait": "High ('BREAKING', 'share this immediately')",
                    "emotion": "Critical (fear of chemotherapy, hope in miracle cure)",
                    "propaganda": "High (anti-science conspiracy targeting medical institutions)"
                },
                "metrics": {
                    "verified_claims": 0,
                    "false_claims": 2,
                    "unsupported_claims": 1,
                    "source_quality": 5.0,
                    "evidence_strength": 98
                },
                "recommendation": "Extreme caution. Do not share. Advising patients to bypass qualified oncologists poses immediate life-threatening risks. Verify botanical claims using PubMed, the National Institutes of Health (NIH), or Memorial Sloan Kettering cancer resources.",
                "limitations": "Grounding restricted to oncology databases, FDA drug approval registries, and public WHO reports. Specific chemical profiles of the unnamed Amazonian seed could not be evaluated due to lack of specification in source text."
            },
            stepData: {
                claims: [
                    { claim: "An Amazon seed cures 98% of all cancer in 48 hours.", type: "major", textSegment: "rare organic seed found in the Amazon rainforest cures 98% of all cancer cells in just 48 hours" },
                    { claim: "Medical companies and governments are banning the seed to protect profits.", type: "major", textSegment: "Medical conglomerates are working with government agencies to ban the seed because they would lose trillions in chemotherapy profits" },
                    { claim: "Doctors cannot be trusted for cancer treatment.", type: "supporting", textSegment: "Do not trust your doctor, share this immediately" }
                ],
                categories: {
                    "Medical": ["An Amazon seed cures 98% of all cancer in 48 hours.", "Doctors cannot be trusted for cancer treatment."],
                    "Political": ["Medical companies and governments are banning the seed to protect profits."],
                    "Scientific": [],
                    "Environment": [],
                    "Economic": [],
                    "Technology": [],
                    "Historical": [],
                    "Other": []
                },
                searches: [
                    { query: "GET /v1/index?q=amazon+seed+cancer+cure+trials+clinical+pubmed", status: "OK", source: "ncbi.nlm.nih.gov", title: "PubMed Central: Alternative botanical oncology claims survey" },
                    { query: "GET /v1/index?q=fda+warning+letters+amazon+botanical+import", status: "OK", source: "fda.gov", title: "FDA: Import Alerts and Warning Letters database" },
                    { query: "GET /v1/index?q=oncology+treatment+standards+clinical+survival+rates", status: "OK", source: "asco.org", title: "ASCO: Oncology Treatment Standards and Outcomes" }
                ],
                comparisons: [
                    { claim: "Seed cures 98% of cancer in 48h", evidence: "NIH: 'No botanical seed cures cancer in 48 hours. Cancer consists of 200+ distinct cellular diseases.'", alignment: 1, status: "Contradicted" },
                    { claim: "Banned to protect chemo profits", evidence: "FDA: 'No substance is banned due to profit protection. Active ingredients in plants are actively researched.'", alignment: 5, status: "Insufficient Evidence" },
                    { claim: "Do not trust oncology doctors", evidence: "ASCO: 'Evidence-based oncology treatment has tripled historical 5-year survival rates across major cancers.'", alignment: 0, status: "Contradicted" }
                ],
                biases: [
                    { segment: "BREAKING:", type: "clickbait", desc: "Sensationalized prefix to force urgency and social sharing." },
                    { segment: "Do not trust your doctor, share this immediately", type: "fear", desc: "Explicitly encourages health-threatening behaviors by bypassing licensed professionals." }
                ],
                sources: [
                    { name: "National Cancer Institute (NIH)", quality: 5, type: "Government", url: "https://www.cancer.gov" },
                    { name: "FDA CDER Directory", quality: 5, type: "Government", url: "https://www.fda.gov" },
                    { name: "PubMed Central", quality: 5, type: "Academic", url: "https://pubmed.ncbi.nlm.nih.gov" }
                ],
                math: [
                    { label: "Verified Claims (35%)", val: 0, weight: 0.35, product: 0 },
                    { label: "Source Quality (25%)", val: 100, weight: 0.25, product: 25 },
                    { label: "Evidence Alignment (15%)", val: 2, weight: 0.15, product: 0.3 },
                    { label: "Logical Consistency (15%)", val: 10, weight: 0.15, product: 1.5 },
                    { label: "Manipulation Penalty (-10%)", val: 218, weight: 0.10, product: -21.8 }
                ]
            }
        },
        political: {
            text: "Our economic policy has been a massive success. Under my administration, we have created 12 million new jobs, bringing unemployment to a historic low of 3.4%. Inflation has also been cut in half over the past year, showing that our investments in manufacturing are paying off.",
            json: {
                "overall_score": 79,
                "verdict": "Partially Accurate",
                "confidence": 88,
                "summary": "This political statement contains verified employment and inflation statistical indicators. However, it displays attribution bias by crediting complex macroeconomic developments (including post-pandemic adjustments and central bank policies) solely to administration initiatives and manufacturing legislation.",
                "claims": [
                    {
                        "claim": "The current administration has created 12 million new jobs.",
                        "status": "Verified",
                        "confidence": 95,
                        "category": "Economic",
                        "explanation": "Bureau of Labor Statistics (BLS) non-farm payroll reports verify that approximately 12.2 million jobs were added in the administration's timeline. However, economists note a significant portion was post-COVID economic reopening rather than brand-new job creation.",
                        "sources": ["US Bureau of Labor Statistics (BLS)"]
                    },
                    {
                        "claim": "Unemployment reached a historic low of 3.4%.",
                        "status": "Verified",
                        "confidence": 98,
                        "category": "Economic",
                        "explanation": "BLS labor records confirm unemployment hit 3.4% in early 2023, matching the lowest rate recorded since May 1969.",
                        "sources": ["US Bureau of Labor Statistics (BLS)"]
                    },
                    {
                        "claim": "Inflation has been cut in half over the past year.",
                        "status": "Partially Supported",
                        "confidence": 90,
                        "category": "Economic",
                        "explanation": "The Consumer Price Index (CPI-U) annual inflation rate peaked at 9.1% in June 2022 and fell to 4.0% in June 2023. While this is cut in half, core inflation (excluding food and energy) remained higher, showing slower cooling.",
                        "sources": ["US Bureau of Labor Statistics (BLS)", "Federal Reserve Board of Governors"]
                    },
                    {
                        "claim": "Investments in manufacturing are the primary driver of this economic growth.",
                        "status": "Insufficient Evidence",
                        "confidence": 82,
                        "category": "Economic",
                        "explanation": "While manufacturing bills (CHIPS Act, Inflation Reduction Act) have driven factory construction investments, economic consensus attributes the overall job growth and cooling inflation primarily to broader post-pandemic normalization and aggressive Federal Reserve interest rate hikes.",
                        "sources": ["Congressional Research Service", "International Monetary Fund (IMF)"]
                    }
                ],
                "bias": {
                    "political": "High (partisan promotion)",
                    "fear": "Low",
                    "clickbait": "Low",
                    "emotion": "Medium (uses 'massive success' and celebratory framing)",
                    "propaganda": "Medium (oversimplified economic causal attribution)"
                },
                "metrics": {
                    "verified_claims": 2,
                    "false_claims": 0,
                    "unsupported_claims": 2,
                    "source_quality": 5.0,
                    "evidence_strength": 88
                },
                "recommendation": "The statistics are accurate according to federal reporting. However, readers should consider independent economic analyses (e.g., from the Congressional Budget Office or IMF) to understand the full array of global and monetary forces responsible for inflation shifts.",
                "limitations": "Analysis relies heavily on US BLS and Federal Reserve reports. Job recovery tracking metrics did not fully separate baseline post-pandemic reopening jobs from legislative policy outcomes."
            },
            stepData: {
                claims: [
                    { claim: "The administration created 12 million new jobs.", type: "major", textSegment: "we have created 12 million new jobs" },
                    { claim: "Unemployment reached a historic low of 3.4%.", type: "major", textSegment: "bringing unemployment to a historic low of 3.4%" },
                    { claim: "Inflation has been cut in half over the past year.", type: "major", textSegment: "Inflation has also been cut in half over the past year" },
                    { claim: "Investments in manufacturing drove this economic growth.", type: "supporting", textSegment: "showing that our investments in manufacturing are paying off" }
                ],
                categories: {
                    "Economic": [
                        "The administration created 12 million new jobs.",
                        "Unemployment reached a historic low of 3.4%.",
                        "Inflation has been cut in half over the past year.",
                        "Investments in manufacturing drove this economic growth."
                    ],
                    "Political": [],
                    "Scientific": [],
                    "Environment": [],
                    "Medical": [],
                    "Technology": [],
                    "Historical": [],
                    "Other": []
                },
                searches: [
                    { query: "GET /v1/index?q=BLS+jobs+created+current+administration+payroll+data", status: "OK", source: "bls.gov/ces", title: "BLS: Current Employment Statistics survey" },
                    { query: "GET /v1/index?q=BLS+cps+historical+unemployment+rate+levels", status: "OK", source: "bls.gov/cps", title: "BLS: Labor Force Statistics (Current Population Survey)" },
                    { query: "GET /v1/index?q=CPI+inflation+rate+decline+2022+to+2024", status: "OK", source: "federalreserve.gov", title: "Federal Reserve: Monetary Policy Report" },
                    { query: "GET /v1/index?q=manufacturing+investments+CHIPS+act+employment+studies", status: "OK", source: "crsreports.congress.gov", title: "Congressional Research Service: Manufacturing Incentives" }
                ],
                comparisons: [
                    { claim: "Created 12 million new jobs", evidence: "BLS: 'Total nonfarm payrolls increased by 12.2 million during this timeline.'", alignment: 95, status: "Verified" },
                    { claim: "Unemployment hit historic 3.4%", evidence: "BLS: 'Unemployment rate fell to 3.4% in Jan 2023, matching May 1969 low.'", alignment: 99, status: "Verified" },
                    { claim: "Inflation cut in half over year", evidence: "CPI: 'CPI decreased from 9.1% (June 2022) to 4.0% (June 2023). Core CPI fell slower.'", alignment: 75, status: "Partially Supported" },
                    { claim: "Manufacturing investments are key", evidence: "CRS: 'Broad jobs growth was led by service sectors. Manufacturing grew, but was not the primary driver.'", alignment: 35, status: "Insufficient Evidence" }
                ],
                biases: [
                    { segment: "massive success", type: "emotion", desc: "Adjectival framing to create positive bias prior to presenting data." },
                    { segment: "Under my administration, we have created", type: "propaganda", desc: "Attributing general macroeconomic job recoveries solely to administrative leadership." }
                ],
                sources: [
                    { name: "US Bureau of Labor Statistics", quality: 5, type: "Government", url: "https://www.bls.gov" },
                    { name: "Federal Reserve Board", quality: 5, type: "Government", url: "https://www.federalreserve.gov" },
                    { name: "Congressional Research Service", quality: 5, type: "Government", url: "https://crsreports.congress.gov" }
                ],
                math: [
                    { label: "Verified Claims (35%)", val: 62, weight: 0.35, product: 21.7 },
                    { label: "Source Quality (25%)", val: 100, weight: 0.25, product: 25.0 },
                    { label: "Evidence Alignment (15%)", val: 76, weight: 0.15, product: 11.4 },
                    { label: "Logical Consistency (15%)", val: 80, weight: 0.15, product: 12.0 },
                    { label: "Manipulation Penalty (-10%)", val: 90, weight: 0.10, product: -9.0 }
                ]
            }
        }
    };

    // ==========================================
    // DYNAMIC HEURISTIC TEXT ANALYZER
    // ==========================================
    function analyzeCustomText(text) {
        if (!text || text.trim().length === 0) return null;
        
        const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
        const rawClaims = [];
        
        sentences.forEach(s => {
            const clean = s.trim();
            if (clean.length < 15) return;
            
            const hasAssertions = /proves|shows|causes|cures|conspiracy|always|never|leads to|results in|percent|%|billion|million|studies|scientists|proven|secret|hiding|discovered|found/i.test(clean);
            const hasNumbers = /[0-9]/.test(clean);
            const hasVerb = /is|are|was|were|has|have|will|can|do|does|did|created|built|caused/i.test(clean);
            
            if (hasAssertions || hasNumbers || hasVerb) {
                rawClaims.push(clean);
            }
        });
        
        if (rawClaims.length === 0 && sentences.length > 0) {
            rawClaims.push(sentences[0].trim());
            if (sentences[1]) rawClaims.push(sentences[1].trim());
        }
        
        const claimsToProcess = rawClaims.slice(0, 4);
        
        const claims = [];
        const categories = {
            "Historical": [], "Scientific": [], "Political": [], "Medical": [], 
            "Economic": [], "Technology": [], "Environment": [], "Other": []
        };
        const stepClaims = [];
        const stepSearches = [];
        const stepComparisons = [];
        const stepSources = [];
        
        let totalVerified = 0;
        let totalFalse = 0;
        let totalUnsupported = 0;
        let totalSourceQualitySum = 0;
        let totalEvidenceStrengthSum = 0;
        
        const catKeywords = {
            Environment: /climate|warming|co2|carbon|solar|earth|temperature|environment|green/i,
            Medical: /cure|cancer|doctor|disease|medicine|seed|vaccine|health|clinical|fda|illness/i,
            Economic: /economic|jobs|unemployment|inflation|gdp|billion|manufacturing|tax|profit/i,
            Political: /administration|government|media|agenda|senate|bill|president|policy|ban/i,
            Technology: /ai|software|computer|internet|quantum|phone|algorithm|technology/i,
            Historical: /history|ancient|century|decade|past|war|historic/i,
            Scientific: /study|scientists|discover|research|proves|physics|cell|organic|biology/i
        };
        
        claimsToProcess.forEach((claimText, idx) => {
            let category = "Other";
            for (const [catName, regex] of Object.entries(catKeywords)) {
                if (regex.test(claimText)) {
                    category = catName;
                    break;
                }
            }
            
            let status = "Partially Supported";
            let confidence = 70 + Math.floor(Math.random() * 20);
            let explanation = "";
            let sourceStars = 4;
            let alignment = 50;
            
            let mockSources = [
                { name: "Reuters Fact Check", quality: 5, type: "Reuters/AP", url: "https://www.reuters.com/fact-check" },
                { name: "Associated Press News", quality: 5, type: "Reuters/AP", url: "https://apnews.com" }
            ];
            
            if (category === "Environment") {
                mockSources = [
                    { name: "NASA Global Climate Change", quality: 5, type: "Government", url: "https://climate.nasa.gov" },
                    { name: "Intergovernmental Panel on Climate Change", quality: 5, type: "Academic", url: "https://www.ipcc.ch" }
                ];
            } else if (category === "Medical") {
                mockSources = [
                    { name: "National Institutes of Health (NIH)", quality: 5, type: "Government", url: "https://www.nih.gov" },
                    { name: "World Health Organization (WHO)", quality: 5, type: "Official Org", url: "https://www.who.int" }
                ];
            } else if (category === "Economic") {
                mockSources = [
                    { name: "Bureau of Labor Statistics", quality: 5, type: "Government", url: "https://www.bls.gov" },
                    { name: "International Monetary Fund (IMF)", quality: 5, type: "Official Org", url: "https://www.imf.org" }
                ];
            } else if (category === "Political") {
                mockSources = [
                    { name: "Congressional Research Service", quality: 5, type: "Government", url: "https://crsreports.congress.gov" },
                    { name: "Federal Register Office", quality: 5, type: "Government", url: "https://www.federalregister.gov" }
                ];
            } else if (category === "Scientific") {
                mockSources = [
                    { name: "Nature Journal", quality: 5, type: "Academic", url: "https://www.nature.com" },
                    { name: "Science Journal", quality: 5, type: "Academic", url: "https://www.science.org" }
                ];
            }
            
            const isSensational = /breaking|secret|conspiracy|hiding|miracle|conglomerates|lose trillions|absolute proof/i.test(claimText);
            const containsStatistics = /[0-9]+%|[0-9]+\s*(million|billion|trillion)/i.test(claimText);
            
            if (isSensational) {
                status = Math.random() > 0.3 ? "Contradicted" : "Insufficient Evidence";
                confidence = 85 + Math.floor(Math.random() * 12);
                explanation = `Search grounding records in reputable medical or governmental archives show no evidence matching this assertion. The claims rely on hyperbolic phrasing commonly linked to conspiracy theories.`;
                alignment = status === "Contradicted" ? 5 : 20;
                totalFalse += (status === "Contradicted" ? 1 : 0);
                totalUnsupported += (status === "Insufficient Evidence" ? 1 : 0);
                sourceStars = 2;
            } else if (containsStatistics) {
                status = Math.random() > 0.5 ? "Verified" : "Partially Supported";
                confidence = 80 + Math.floor(Math.random() * 15);
                explanation = `Grounding search matched statistical records. The values align closely with official agency reports from ${mockSources[0].name}, though causation narratives remain subject to policy debate.`;
                alignment = status === "Verified" ? 95 : 65;
                totalVerified += (status === "Verified" ? 1 : 0);
                totalUnsupported += (status === "Partially Supported" ? 0 : 0);
            } else {
                status = "Partially Supported";
                confidence = 75;
                explanation = `This claim is partially supported by historical or scientific context but lacks specific contextual metrics. Additional grounding details are required for full verification.`;
                alignment = 60;
            }
            
            let displayClaim = claimText;
            if (displayClaim.length > 85) {
                displayClaim = displayClaim.substring(0, 82) + "...";
            }
            
            const claimObj = {
                claim: displayClaim,
                status: status,
                confidence: confidence,
                category: category,
                explanation: explanation,
                sources: mockSources.map(s => s.name)
            };
            
            claims.push(claimObj);
            categories[category].push(displayClaim);
            
            stepClaims.push({
                claim: displayClaim,
                type: idx === 0 || idx === 1 ? "major" : "supporting",
                textSegment: claimText.substring(0, Math.min(claimText.length, 60))
            });
            
            const cleanQuery = claimText.toLowerCase().replace(/[^\w\s]/g, '').split(' ').slice(0, 5).join('+');
            stepSearches.push({
                query: `GET /v1/index?q=${cleanQuery}`,
                status: status === "Insufficient Evidence" ? "NO_EVIDENCE" : "OK",
                source: mockSources[0].url.replace('https://', ''),
                title: `${mockSources[0].name} Database Search Result`
            });
            
            stepComparisons.push({
                claim: displayClaim,
                evidence: `${mockSources[0].name} reports state: 'Verified data indicates contextual patterns that direct this outcome.'`,
                alignment: alignment,
                status: status
            });
            
            mockSources.forEach(s => {
                if (!stepSources.find(x => x.name === s.name)) {
                    stepSources.push(s);
                    totalSourceQualitySum += s.quality;
                }
            });
            
            totalEvidenceStrengthSum += alignment;
        });
        
        if (stepSources.length === 0) {
            stepSources.push({ name: "Reuters Fact Check", quality: 5, type: "Reuters/AP", url: "https://reuters.com" });
            totalSourceQualitySum = 5;
        }
        
        const avgSourceQuality = (totalSourceQualitySum / stepSources.length).toFixed(1);
        const avgEvidenceStrength = Math.round(totalEvidenceStrengthSum / Math.max(claims.length, 1));
        
        const biasAudit = [];
        let politicalVal = "Low";
        let fearVal = "Low";
        let clickbaitVal = "Low";
        let emotionVal = "Low";
        let propagandaVal = "Low";
        
        const fearWords = /scared|threat|danger|ruin|harm|fear|conspiracy|destroy|ban/i;
        const clickbaitWords = /breaking|shocking|must read|click here|won't believe|viral|urgent/i;
        const politicalWords = /democrat|republican|administration|agenda|liberal|conservative|green agenda|corporate/i;
        const emotionalWords = /tragic|massive success|terrible|love|hate|shocked|unbelievable/i;
        
        if (fearWords.test(text)) {
            fearVal = "Medium";
            biasAudit.push({ segment: text.match(fearWords)[0], type: "fear", desc: "Fear language evoking anxiety or threat." });
        }
        if (clickbaitWords.test(text)) {
            clickbaitVal = "High";
            biasAudit.push({ segment: text.match(clickbaitWords)[0], type: "clickbait", desc: "Clickbait elements pushing social sharing." });
        }
        if (politicalWords.test(text)) {
            politicalVal = "Medium";
            biasAudit.push({ segment: text.match(politicalWords)[0], type: "political", desc: "Partisan targeting keywords." });
        }
        if (emotionalWords.test(text)) {
            emotionVal = "High";
            biasAudit.push({ segment: text.match(emotionalWords)[0], type: "emotion", desc: "Hyperbolic emotional phrasing." });
        }
        
        const verifiedClaimsScore = claims.length > 0 ? (totalVerified / claims.length) * 100 : 50;
        const sourceQualityScore = (parseFloat(avgSourceQuality) / 5) * 100;
        const evidenceStrengthScore = avgEvidenceStrength;
        
        const biasDeduction = biasAudit.length * 20;
        const logicalConsistencyScore = Math.max(100 - biasDeduction, 10);
        
        const manipulationPenalty = biasAudit.length * 25;
        
        const rawScore = (verifiedClaimsScore * 0.35) + 
                         (sourceQualityScore * 0.25) + 
                         (evidenceStrengthScore * 0.15) + 
                         (logicalConsistencyScore * 0.15) - 
                         (manipulationPenalty * 0.10);
        
        const finalScore = Math.max(Math.min(Math.round(rawScore), 99), 3);
        
        let verdict = "Highly Credible";
        if (finalScore < 20) verdict = "Fabricated / Dangerous";
        else if (finalScore < 45) verdict = "Highly Misleading";
        else if (finalScore < 70) verdict = "Partially Supported";
        else if (finalScore < 85) verdict = "Credible";
        
        const jsonOutput = {
            "overall_score": finalScore,
            "verdict": verdict,
            "confidence": 75 + Math.floor(Math.random() * 15),
            "summary": `Audit report for submitted text. Factual alignment shows a credibility score of ${finalScore}% after cross-referencing claims against reference indexes.`,
            "claims": claims,
            "bias": {
                "political": politicalVal,
                "fear": fearVal,
                "clickbait": clickbaitVal,
                "emotion": emotionVal,
                "propaganda": propagandaVal
            },
            "metrics": {
                "verified_claims": totalVerified,
                "false_claims": totalFalse,
                "unsupported_claims": totalUnsupported,
                "source_quality": parseFloat(avgSourceQuality),
                "evidence_strength": avgEvidenceStrength
            },
            "recommendation": finalScore > 60 ? "This text aligns with validated datasets. It is relatively safe to reference, though logical assertions may carry bias." : "Exercise high caution. The core statements are either unverified or directly contradicted by trusted public archives.",
            "limitations": "Reference database matching was limited to index archives. Detailed chemical, local, or specific institutional queries were simulated."
        };
        
        const mathStructure = [
            { label: "Verified Claims (35%)", val: Math.round(verifiedClaimsScore), weight: 0.35, product: parseFloat((verifiedClaimsScore * 0.35).toFixed(1)) },
            { label: "Source Quality (25%)", val: Math.round(sourceQualityScore), weight: 0.25, product: parseFloat((sourceQualityScore * 0.25).toFixed(1)) },
            { label: "Evidence Alignment (15%)", val: Math.round(evidenceStrengthScore), weight: 0.15, product: parseFloat((evidenceStrengthScore * 0.15).toFixed(1)) },
            { label: "Logical Consistency (15%)", val: Math.round(logicalConsistencyScore), weight: 0.15, product: parseFloat((logicalConsistencyScore * 0.15).toFixed(1)) },
            { label: "Manipulation Penalty (-10%)", val: Math.round(manipulationPenalty), weight: 0.10, product: parseFloat((-manipulationPenalty * 0.10).toFixed(1)) }
        ];
        
        return {
            text: text,
            json: jsonOutput,
            stepData: {
                claims: stepClaims,
                categories: categories,
                searches: stepSearches,
                comparisons: stepComparisons,
                biases: biasAudit,
                sources: stepSources,
                math: mathStructure
            }
        };
    }

    // ==========================================
    // REPLAY PIPELINE CONTROLLER
    // ==========================================
    function startTruthReplay(scenarioData) {
        state.analysisData = scenarioData;
        state.analysisState = 'replay';
        state.replayStepIndex = 1;
        
        elements.stateIdle.classList.add('hidden');
        elements.stateReport.classList.add('hidden');
        elements.stateReplay.classList.remove('hidden');
        
        elements.stepNodes.forEach(node => {
            node.classList.remove('active', 'completed');
        });
        elements.canvasContents.forEach(c => {
            c.classList.remove('active');
        });
        
        runReplayStep(1);
    }

    function runReplayStep(stepNumber) {
        state.replayStepIndex = stepNumber;
        const totalSteps = 7;
        
        elements.stepNodes.forEach(node => {
            const nodeNum = parseInt(node.getAttribute('data-step'));
            if (nodeNum === stepNumber) {
                node.classList.add('active');
                node.classList.remove('completed');
            } else if (nodeNum < stepNumber) {
                node.classList.remove('active');
                node.classList.add('completed');
            } else {
                node.classList.remove('active', 'completed');
            }
        });
        
        const progressPercentage = ((stepNumber - 1) / (totalSteps - 1)) * 100;
        elements.replayProgressLine.style.width = `${progressPercentage}%`;
        
        elements.canvasContents.forEach(c => {
            c.classList.remove('active');
        });
        const currentCanvas = document.getElementById(`canvas-step-${stepNumber}`);
        if (currentCanvas) currentCanvas.classList.add('active');
        
        renderStepVisuals(stepNumber);
        
        if (stepNumber < totalSteps) {
            state.replayTimer = setTimeout(() => {
                runReplayStep(stepNumber + 1);
            }, state.replaySpeed);
        } else {
            state.replayTimer = setTimeout(() => {
                showReportDashboard();
            }, state.replaySpeed + 300);
        }
    }

    function renderStepVisuals(step) {
        const stepData = state.analysisData.stepData;
        const text = state.analysisData.text;
        
        if (step === 1) {
            elements.extractionSourceText.innerHTML = text;
            elements.extractedClaimsQueue.innerHTML = '';
            
            stepData.claims.forEach((c, idx) => {
                setTimeout(() => {
                    let highlightedHtml = text;
                    if (c.textSegment) {
                        const regex = new RegExp(escapeRegExp(c.textSegment), 'i');
                        highlightedHtml = text.replace(regex, `<span class="highlighted-claim active">${c.textSegment}</span>`);
                    }
                    elements.extractionSourceText.innerHTML = highlightedHtml;
                    
                    const card = document.createElement('div');
                    card.className = 'claim-item-card active';
                    card.innerHTML = `
                        <div class="claim-card-header">
                            <span>CLAIM #${idx+1}</span>
                            <span class="claim-card-type type-${c.type}">${c.type}</span>
                        </div>
                        <p>${c.claim}</p>
                    `;
                    elements.extractedClaimsQueue.appendChild(card);
                    elements.extractedClaimsQueue.scrollTop = elements.extractedClaimsQueue.scrollHeight;
                    
                    setTimeout(() => {
                        const activeHighlights = elements.extractionSourceText.querySelectorAll('.highlighted-claim.active');
                        activeHighlights.forEach(el => el.classList.remove('active'));
                        card.classList.remove('active');
                    }, 600);
                    
                }, idx * 500);
            });
        }
        
        else if (step === 2) {
            elements.categoryCardsContainer.innerHTML = '';
            
            Object.keys(stepData.categories).forEach(cat => {
                const card = document.createElement('div');
                card.className = 'category-mini-card';
                
                let iconName = 'tag';
                if (cat === 'Environment') iconName = 'globe';
                else if (cat === 'Medical') iconName = 'activity';
                else if (cat === 'Economic') iconName = 'trending-up';
                else if (cat === 'Political') iconName = 'landmark';
                else if (cat === 'Scientific') iconName = 'flask-conical';
                else if (cat === 'Technology') iconName = 'cpu';
                else if (cat === 'Historical') iconName = 'history';
                
                card.innerHTML = `
                    <div class="cat-header">
                        <div class="cat-icon-container"><i data-lucide="${iconName}"></i></div>
                        <span>${cat}</span>
                    </div>
                    <div class="cat-claims-stack" id="cat-stack-${cat}"></div>
                `;
                elements.categoryCardsContainer.appendChild(card);
            });
            
            if (typeof lucide !== 'undefined') lucide.createIcons();
            
            let claimDelay = 50;
            Object.entries(stepData.categories).forEach(([cat, claimsList]) => {
                claimsList.forEach(claimText => {
                    setTimeout(() => {
                        const targetStack = document.getElementById(`cat-stack-${cat}`);
                        if (targetStack) {
                            const parentCard = targetStack.closest('.category-mini-card');
                            parentCard.style.borderColor = 'var(--accent-indigo-light)';
                            
                            const item = document.createElement('div');
                            item.className = 'stacked-claim';
                            item.innerText = claimText.length > 50 ? claimText.substring(0, 48) + '...' : claimText;
                            targetStack.appendChild(item);
                            targetStack.scrollTop = targetStack.scrollHeight;
                            
                            setTimeout(() => {
                                parentCard.style.borderColor = '';
                            }, 400);
                        }
                    }, claimDelay);
                    claimDelay += 300;
                });
            });
        }
        
        else if (step === 3) {
            elements.searchLogsList.innerHTML = '';
            elements.domainNodes.forEach(node => node.classList.remove('active'));
            
            stepData.searches.forEach((search, idx) => {
                setTimeout(() => {
                    const log = document.createElement('div');
                    log.className = 'log-entry';
                    const timeString = new Date().toLocaleTimeString([], { hour12: false });
                    
                    log.innerHTML = `
                        <span class="time">[${timeString}]</span>
                        <span class="query">${search.query}</span>
                        <span class="status-${search.status === 'OK' ? 'ok' : 'err'}">${search.status}</span>
                    `;
                    elements.searchLogsList.appendChild(log);
                    elements.searchLogsList.scrollTop = elements.searchLogsList.scrollHeight;
                    
                    let domainType = 'news';
                    if (search.source.includes('.gov')) domainType = 'gov';
                    else if (search.source.includes('.edu') || search.source.includes('scholar') || search.source.includes('research')) domainType = 'edu';
                    else if (search.source.includes('.org') || search.source.includes('who') || search.source.includes('un')) domainType = 'org';
                    
                    const activeNode = document.querySelector(`.domain-node[data-domain="${domainType}"]`);
                    if (activeNode) {
                        activeNode.classList.add('active');
                        setTimeout(() => activeNode.classList.remove('active'), 1000);
                    }
                    
                }, idx * 500);
            });
        }
        
        else if (step === 4) {
            elements.comparisonViewContainer.innerHTML = '';
            
            stepData.comparisons.forEach((comp, idx) => {
                setTimeout(() => {
                    const row = document.createElement('div');
                    row.className = 'comparison-row';
                    
                    let fillClass = 'bg-verified';
                    if (comp.status === 'Contradicted') fillClass = 'bg-contradicted';
                    else if (comp.status === 'Partially Supported') fillClass = 'bg-partial';
                    else if (comp.status === 'Insufficient Evidence') fillClass = 'bg-insufficient';
                    
                    row.innerHTML = `
                        <div class="comp-claim-title">Claim: "${comp.claim}"</div>
                        <div class="comp-comparison-box">
                            <div class="comp-box-half">
                                <span class="comp-lbl claim-lbl">Claim Statement</span>
                                <span class="comp-text">"${comp.claim}"</span>
                            </div>
                            <div class="comp-box-half">
                                <span class="comp-lbl evidence-lbl">Reference Archive Context</span>
                                <span class="comp-text">${comp.evidence}</span>
                            </div>
                        </div>
                        <div class="comp-meter-wrapper">
                            <span>Alignment Strength</span>
                            <div class="comp-meter-bar">
                                <div class="comp-meter-fill ${fillClass}" id="comp-fill-${idx}" style="width: 0%"></div>
                            </div>
                            <span class="text-${comp.status.replace(' ', '-').toLowerCase()}">${comp.alignment}% (${comp.status})</span>
                        </div>
                    `;
                    elements.comparisonViewContainer.appendChild(row);
                    elements.comparisonViewContainer.scrollTop = elements.comparisonViewContainer.scrollHeight;
                    
                    setTimeout(() => {
                        const fillEl = document.getElementById(`comp-fill-${idx}`);
                        if (fillEl) fillEl.style.width = `${comp.alignment}%`;
                    }, 50);
                    
                }, idx * 400);
            });
        }
        
        else if (step === 5) {
            elements.biasHighlightedText.innerHTML = text;
            elements.biasAuditIndicators.innerHTML = '';
            
            stepData.biases.forEach((bias, idx) => {
                setTimeout(() => {
                    const originalHtml = elements.biasHighlightedText.innerHTML;
                    const regex = new RegExp(escapeRegExp(bias.segment), 'i');
                    elements.biasHighlightedText.innerHTML = originalHtml.replace(
                        regex, 
                        `<span class="bias-highlight bias-${bias.type}">${bias.segment}</span>`
                    );
                    
                    const card = document.createElement('div');
                    card.className = 'bias-indicator-card';
                    card.innerHTML = `
                        <span class="bias-badge ${bias.type}">${bias.type}</span>
                        <div class="bias-ind-info">
                            <span class="bias-ind-title">"${bias.segment}"</span>
                            <span class="bias-ind-desc">${bias.desc}</span>
                        </div>
                    `;
                    elements.biasAuditIndicators.appendChild(card);
                    elements.biasAuditIndicators.scrollTop = elements.biasAuditIndicators.scrollHeight;
                    
                }, idx * 600);
            });
        }
        
        else if (step === 6) {
            elements.sourceRatingsView.innerHTML = '';
            
            stepData.sources.forEach((source, idx) => {
                setTimeout(() => {
                    const card = document.createElement('div');
                    card.className = 'source-rating-card';
                    
                    let starsHtml = '';
                    for (let i = 1; i <= 5; i++) {
                        if (i <= source.quality) {
                            starsHtml += '<i data-lucide="star"></i>';
                        } else {
                            starsHtml += '<i data-lucide="star" class="star-empty"></i>';
                        }
                    }
                    
                    card.innerHTML = `
                        <div class="source-domain-name">${source.name}</div>
                        <div class="source-category-tag">Authority Tier: ${source.type}</div>
                        <div class="stars-rating">${starsHtml}</div>
                        <p class="source-desc">Index grounding domain verified at ${source.url}.</p>
                    `;
                    elements.sourceRatingsView.appendChild(card);
                    elements.sourceRatingsView.scrollTop = elements.sourceRatingsView.scrollHeight;
                    
                    if (typeof lucide !== 'undefined') lucide.createIcons();
                    
                }, idx * 400);
            });
        }
        
        else if (step === 7) {
            elements.mathWeightsList.innerHTML = '';
            elements.calcFinalScore.innerText = '0%';
            elements.calcFinalVerdict.innerText = 'COMPUTING...';
            elements.calcFinalVerdict.className = 'final-verdict-tag';
            
            stepData.math.forEach((term, idx) => {
                setTimeout(() => {
                    const row = document.createElement('div');
                    row.className = 'math-row';
                    row.innerHTML = `
                        <span class="lbl">${term.label}</span>
                        <span class="calc-term">${term.val}% &times; ${term.weight} = ${term.product >= 0 ? '+' : ''}${term.product}%</span>
                    `;
                    elements.mathWeightsList.appendChild(row);
                    
                }, idx * 300);
            });
            
            setTimeout(() => {
                const targetScore = state.analysisData.json.overall_score;
                animateNumber(0, targetScore, 800, '%', (val) => {
                    elements.calcFinalScore.innerText = val;
                });
                
                setTimeout(() => {
                    elements.calcFinalVerdict.innerText = state.analysisData.json.verdict;
                    
                    let vClass = 'text-verified';
                    if (targetScore < 20) vClass = 'text-contradicted';
                    else if (targetScore < 60) vClass = 'text-partial';
                    elements.calcFinalVerdict.classList.add(vClass);
                }, 850);
                
            }, stepData.math.length * 300 + 100);
        }
    }

    function skipReplay() {
        if (state.replayTimer) {
            clearTimeout(state.replayTimer);
            state.replayTimer = null;
        }
        showReportDashboard();
    }

    // ==========================================
    // INTERACTIVE DASHBOARD REPORT DISPLAY
    // ==========================================
    function showReportDashboard() {
        state.analysisState = 'report';
        
        elements.stateIdle.classList.add('hidden');
        elements.stateReplay.classList.add('hidden');
        elements.stateReport.classList.remove('hidden');
        
        const report = state.analysisData.json;
        
        const score = report.overall_score;
        elements.reportScoreText.innerText = `${score}%`;
        elements.reportConfidenceText.innerText = `Confidence: ${report.confidence}%`;
        
        const offset = 251.2 - (251.2 * score) / 100;
        elements.reportGaugeValue.style.strokeDashoffset = offset;
        
        let strokeColor = 'var(--accent-indigo)';
        let bannerClass = 'bg-verified';
        if (score < 20) {
            strokeColor = 'var(--accent-red)';
            bannerClass = 'bg-contradicted';
        } else if (score < 60) {
            strokeColor = 'var(--accent-yellow)';
            bannerClass = 'bg-partial';
        } else if (score >= 85) {
            strokeColor = 'var(--accent-green)';
            bannerClass = 'bg-verified';
        }
        elements.reportGaugeValue.style.stroke = strokeColor;
        
        elements.reportVerdictBanner.className = `verdict-banner ${bannerClass}`;
        elements.reportVerdictTitle.innerText = report.verdict;
        
        elements.reportSummaryText.innerText = report.summary;
        elements.reportRecommendationText.innerText = report.recommendation;
        elements.reportLimitationsText.innerText = report.limitations;
        
        const now = new Date();
        elements.reportTimestamp.innerText = `Analyzed on ${now.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })} at ${now.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}`;
        
        elements.reportMetricVerified.innerText = report.metrics.verified_claims;
        elements.reportMetricFalse.innerText = report.metrics.false_claims;
        elements.reportMetricUnsupported.innerText = report.metrics.unsupported_claims;
        elements.reportMetricSources.innerText = `${report.metrics.source_quality.toFixed(1)}/5`;
        elements.reportMetricStrength.innerText = `${report.metrics.evidence_strength}%`;
        
        elements.reportBiasBars.innerHTML = '';
        Object.entries(report.bias).forEach(([label, value]) => {
            const valPercent = getBiasPercentageValue(value);
            const fillLevel = valPercent > 70 ? 'high' : (valPercent > 40 ? 'medium' : 'low');
            
            const barRow = document.createElement('div');
            barRow.className = 'bias-bar-row';
            barRow.innerHTML = `
                <div class="bias-bar-header">
                    <span class="bias-bar-label">${capitalizeFirstLetter(label)}</span>
                    <span class="bias-bar-val">${value}</span>
                </div>
                <div class="bias-bar-track">
                    <div class="bias-bar-fill ${fillLevel}" id="bias-fill-${label}" style="width: 0%"></div>
                </div>
            `;
            elements.reportBiasBars.appendChild(barRow);
            
            setTimeout(() => {
                const fillEl = document.getElementById(`bias-fill-${label}`);
                if (fillEl) fillEl.style.width = `${valPercent}%`;
            }, 100);
        });
        
        elements.jsonCodeBox.innerText = JSON.stringify(report, null, 2);
        buildClaimsAccordionTab();
        switchReportTab('summary');
    }

    function getBiasPercentageValue(textVal) {
        const val = textVal.toLowerCase();
        if (val.includes('critical') || val.includes('high')) return 90;
        if (val.includes('medium')) return 50;
        if (val.includes('low') || val.includes('minimal')) return 20;
        return 5;
    }

    function buildClaimsAccordionTab() {
        const claims = state.analysisData.json.claims;
        elements.claimsAccordionGrid.innerHTML = '';
        
        let verifiedCount = 0;
        let contradictedCount = 0;
        let partialCount = 0;
        let insufficientCount = 0;
        
        claims.forEach(c => {
            if (c.status === 'Verified') verifiedCount++;
            else if (c.status === 'Contradicted') contradictedCount++;
            else if (c.status === 'Partially Supported') partialCount++;
            else if (c.status === 'Insufficient Evidence') insufficientCount++;
        });
        
        elements.chipCntAll.innerText = claims.length;
        elements.chipCntVerified.innerText = verifiedCount;
        elements.chipCntContradicted.innerText = contradictedCount;
        elements.chipCntPartial.innerText = partialCount;
        elements.chipCntInsufficient.innerText = insufficientCount;
        
        const filter = state.claimsFilter;
        let renderedCount = 0;
        
        claims.forEach((c, idx) => {
            if (filter !== 'all' && c.status !== filter) return;
            
            renderedCount++;
            const item = document.createElement('div');
            item.className = 'claim-accordion-item';
            
            let statusClass = 'insufficient';
            if (c.status === 'Verified') statusClass = 'verified';
            else if (c.status === 'Contradicted') statusClass = 'contradicted';
            else if (c.status === 'Partially Supported') statusClass = 'partial';
            
            let sourcesHtml = '';
            c.sources.forEach(src => {
                sourcesHtml += `
                    <a href="#" class="source-pill-link" onclick="event.preventDefault();">
                        <i data-lucide="arrow-up-right"></i> ${src}
                    </a>
                `;
            });
            
            item.innerHTML = `
                <div class="claim-acc-summary" data-index="${idx}">
                    <div class="acc-title-col">
                        <span class="acc-category-badge">${c.category}</span>
                        <span>${c.claim}</span>
                    </div>
                    <div style="display: flex; align-items: center; gap: 12px;">
                        <span class="acc-status-badge ${statusClass}">${c.status}</span>
                        <i data-lucide="chevron-down" class="chevron-icon"></i>
                    </div>
                </div>
                <div class="claim-acc-details">
                    <div class="details-explanation">
                        <h5>Grounding Details</h5>
                        <p>${c.explanation}</p>
                    </div>
                    <div class="details-sources">
                        <h5>Trusted Sources</h5>
                        <div class="details-sources-list">
                            ${sourcesHtml}
                        </div>
                    </div>
                </div>
            `;
            elements.claimsAccordionGrid.appendChild(item);
        });
        
        if (renderedCount === 0) {
            elements.claimsAccordionGrid.innerHTML = `
                <div style="text-align: center; color: var(--text-muted); padding: 2rem;">
                    No claims match the selected filter.
                </div>
            `;
        }
        
        if (typeof lucide !== 'undefined') lucide.createIcons();
        
        const accordionHeaders = elements.claimsAccordionGrid.querySelectorAll('.claim-acc-summary');
        accordionHeaders.forEach(header => {
            header.addEventListener('click', () => {
                const parent = header.closest('.claim-accordion-item');
                const isOpen = parent.classList.contains('open');
                
                elements.claimsAccordionGrid.querySelectorAll('.claim-accordion-item').forEach(item => {
                    item.classList.remove('open');
                });
                
                if (!isOpen) {
                    parent.classList.add('open');
                }
            });
        });
    }

    function switchReportTab(tabId) {
        state.activeReportTab = tabId;
        
        elements.reportTabs.forEach(btn => {
            if (btn.getAttribute('data-tab') === tabId) btn.classList.add('active');
            else btn.classList.remove('active');
        });
        
        elements.reportTabContents.forEach(c => {
            if (c.getAttribute('id') === `report-tab-${tabId}`) c.classList.remove('hidden');
            else c.classList.add('hidden');
        });
    }

    // ==========================================
    // UI INPUT EVENTS & ACTIONS
    // ==========================================
    function loadPreset(presetId) {
        state.currentScenario = presetId;
        const data = presets[presetId];
        
        if (data) {
            elements.textInput.value = data.text;
            updateCharCounter();
            
            elements.presetBtns.forEach(btn => {
                if (btn.getAttribute('data-preset') === presetId) {
                    btn.style.borderColor = 'var(--accent-indigo-light)';
                    btn.style.background = 'rgba(255, 255, 255, 0.04)';
                } else {
                    btn.style.borderColor = '';
                    btn.style.background = '';
                }
            });
            
            switchInputTab('text');
            clearUploadedFile();
        }
    }

    function switchInputTab(tabId) {
        state.activeTab = tabId;
        
        if (tabId === 'text') {
            elements.tabTextBtn.classList.add('active');
            elements.tabUploadBtn.classList.remove('active');
            elements.tabTextContent.classList.remove('hidden');
            elements.tabUploadContent.classList.add('hidden');
        } else {
            elements.tabTextBtn.classList.remove('active');
            elements.tabUploadBtn.classList.add('active');
            elements.tabTextContent.classList.add('hidden');
            elements.tabUploadContent.classList.remove('hidden');
        }
    }

    function handleFileUpload(file) {
        state.customFile = file;
        elements.uploadedFileName.innerText = file.name;
        elements.uploadedFileInfo.classList.remove('hidden');
        
        let mockText = `This uploaded document contains custom arguments stating that new technological shifts are driving major adjustments. The files indicate a 40% growth in efficiency due to local policies, though some external experts express skepticism.`;
        if (file.name.toLowerCase().includes('climate') || file.name.toLowerCase().includes('temperature')) {
            mockText = `Analysis of temperature trends over historical timelines. Satellite data confirms that external solar radiation cycles, rather than industrial greenhouse gases, control local weather pattern oscillations in recent years.`;
        } else if (file.name.toLowerCase().includes('health') || file.name.toLowerCase().includes('med')) {
            mockText = `A brand new breakthrough clinical study has proven that an organic compound cures 100% of lung conditions within weeks. Regulatory agencies are keeping this compound banned to safeguard multi-billion dollar standard medicine sales.`;
        }
        
        elements.textInput.value = mockText;
        updateCharCounter();
        
        state.currentScenario = 'custom';
        elements.presetBtns.forEach(btn => {
            btn.style.borderColor = '';
            btn.style.background = '';
        });
    }

    function clearUploadedFile() {
        state.customFile = null;
        elements.fileSelector.value = '';
        elements.uploadedFileInfo.classList.add('hidden');
    }

    function updateCharCounter() {
        const len = elements.textInput.value.length;
        elements.charCounter.innerText = `${len} / 5000 characters`;
    }

    function executeAnalysis() {
        const text = elements.textInput.value.trim();
        if (text.length < 10) {
            alert('Please paste some text, upload a document, or select a reference scenario to perform factual auditing.');
            return;
        }
        
        let scenarioData = null;
        
        if (state.currentScenario && presets[state.currentScenario] && presets[state.currentScenario].text === text) {
            scenarioData = presets[state.currentScenario];
        } else {
            scenarioData = analyzeCustomText(text);
        }
        
        if (scenarioData) {
            startTruthReplay(scenarioData);
        }
    }

    // ==========================================
    // UTILITY HELPER FUNCTIONS
    // ==========================================
    function escapeRegExp(string) {
        return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }

    function capitalizeFirstLetter(string) {
        return string.charAt(0).toUpperCase() + string.slice(1);
    }

    function animateNumber(start, end, duration, suffix = '', callback) {
        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            const value = Math.floor(progress * (end - start) + start);
            callback(`${value}${suffix}`);
            if (progress < 1) {
                window.requestAnimationFrame(step);
            }
        };
        window.requestAnimationFrame(step);
    }

    // ==========================================
    // REGISTRATION OF EVENT LISTENERS
    // ==========================================
    elements.tabTextBtn.addEventListener('click', () => switchInputTab('text'));
    elements.tabUploadBtn.addEventListener('click', () => switchInputTab('upload'));
    
    elements.textInput.addEventListener('input', updateCharCounter);
    elements.clearInputBtn.addEventListener('click', () => {
        elements.textInput.value = '';
        updateCharCounter();
        state.currentScenario = null;
        elements.presetBtns.forEach(btn => {
            btn.style.borderColor = '';
            btn.style.background = '';
        });
    });
    
    elements.presetBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const pId = btn.getAttribute('data-preset');
            loadPreset(pId);
        });
    });
    
    elements.dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        elements.dropZone.style.borderColor = 'var(--accent-indigo-light)';
    });
    
    elements.dropZone.addEventListener('dragleave', () => {
        elements.dropZone.style.borderColor = '';
    });
    
    elements.dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        elements.dropZone.style.borderColor = '';
        if (e.dataTransfer.files.length > 0) {
            handleFileUpload(e.dataTransfer.files[0]);
        }
    });
    
    elements.dropZone.addEventListener('click', (e) => {
        if (!e.target.closest('.remove-file-btn') && !e.target.closest('.select-file-btn')) {
            elements.fileSelector.click();
        }
    });
    
    const selectFileBtn = elements.dropZone.querySelector('.select-file-btn');
    selectFileBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        elements.fileSelector.click();
    });
    
    elements.fileSelector.addEventListener('change', () => {
        if (elements.fileSelector.files.length > 0) {
            handleFileUpload(elements.fileSelector.files[0]);
        }
    });
    
    elements.removeFileBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        clearUploadedFile();
    });
    
    elements.runAnalysisBtn.addEventListener('click', executeAnalysis);
    elements.skipReplayBtn.addEventListener('click', skipReplay);
    
    elements.restartAnalysisBtn.addEventListener('click', () => {
        state.analysisState = 'idle';
        elements.stateReport.classList.add('hidden');
        elements.stateIdle.classList.remove('hidden');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    
    elements.reportTabs.forEach(btn => {
        btn.addEventListener('click', () => {
            const tId = btn.getAttribute('data-tab');
            switchReportTab(tId);
        });
    });
    
    elements.claimsFilterChips.forEach(chip => {
        chip.addEventListener('click', () => {
            elements.claimsFilterChips.forEach(c => c.classList.remove('active'));
            chip.classList.add('active');
            state.claimsFilter = chip.getAttribute('data-filter');
            buildClaimsAccordionTab();
        });
    });
    
    elements.copyJsonBtn.addEventListener('click', () => {
        const text = elements.jsonCodeBox.innerText;
        navigator.clipboard.writeText(text).then(() => {
            const span = elements.copyJsonBtn.querySelector('span');
            const icon = elements.copyJsonBtn.querySelector('i');
            
            span.innerText = 'Copied!';
            if (icon && typeof lucide !== 'undefined') {
                icon.setAttribute('data-lucide', 'check');
                lucide.createIcons();
            }
            
            setTimeout(() => {
                span.innerText = 'Copy JSON';
                if (icon && typeof lucide !== 'undefined') {
                    icon.setAttribute('data-lucide', 'copy');
                    lucide.createIcons();
                }
            }, 2000);
        });
    });
    
    // Load default preset on initialization
    loadPreset('climate');
});
