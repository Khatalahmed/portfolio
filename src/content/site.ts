// ─────────────────────────────────────────────────────────────
// Single source of truth for the site. Edit here, nowhere else.
// ─────────────────────────────────────────────────────────────

export const site = {
  name: "Khatalahmed Ali",
  role: "AI / GenAI Engineer",
  tagline: "I build AI systems that are grounded, guarded, and evaluated — not demos.",
  subline:
    "Agentic AI · RAG · LLM fine-tuning. Production GenAI on a commercial analytics platform, and a shelf of systems I build on my own time.",
  location: "Hyderabad, India",
  email: "ahmedkhatal.ai@gmail.com",
  socials: {
    github: "https://github.com/Khatalahmed",
    linkedin: "https://www.linkedin.com/in/khatalahmed-ali-901524103",
  },
  /** Set `available` to false to hide the status badge entirely. */
  available: true,
  availabilityLabel: "Open to GenAI roles · consulting",
  headshotUrl: "/headshot.jpg",
} as const;

export type Metric = { label: string; value: string };

// ── Professional work ────────────────────────────────────────
export type Experience = {
  id: string;
  company: string;
  title: string;
  period: string;
  project: string;
  kicker: string;
  summary: string;
  highlights: string[];
  metrics: Metric[];
  stack: string[];
  image: string;
};

export const experience: Experience[] = [
  {
    id: "pattern-discovery",
    company: "Softroute Info Technologies",
    title: "Data Scientist",
    period: "Nov 2025 — Present",
    project: "AI-Native Analytics Platform — Pattern Discovery Engine",
    kicker: "Primary work",
    summary:
      "I own the machine-learning module of a commercial analytics platform sold to US healthcare buyers. Connect any customer database and the system surfaces business-relevant patterns — cost concentration, provider outliers, seasonal trends, drivers — then lets a non-technical user run them in plain English. It started as a solo proof of concept from a ten-pattern client brief; delivering it earned me ownership of the module in production, driven by feedback from live customer pitches.",
    highlights: [
      "Designed the pattern taxonomy that structures the engine — 13 families spanning 150+ pattern types — with deterministic routing deciding whether each pattern executes as SQL or as a Python ML script.",
      "Built 14 statistical and ML detectors over a statistical extraction layer — every pattern must pass its own statistical check before it is shown. Full-table SQL aggregates for column statistics avoid sample bias, with sampling reserved for correlations and distributions.",
      "Architected the LLM discovery layer — pattern descriptions embedded into a vector store (3072-dim, namespace-isolated per tenant) so plain-English questions retrieve relevant analyses semantically, with authoritative metadata in PostgreSQL.",
      "Built the execution engine: LLM-generated SQL and ML code per customer schema at run time, with deterministic templates as fallback — validated read-only, row- and time-capped, executed in a network-isolated Docker sandbox.",
      "Enforced privacy by design — the system indexes schema, statistics and pattern descriptions only, never customer data, with a runtime guard rejecting any payload containing raw records.",
    ],
    metrics: [
      { label: "pattern families", value: "13" },
      { label: "pattern types", value: "150+" },
      { label: "detectors built", value: "14" },
      { label: "vector storage cut", value: "~50%" },
    ],
    stack: ["Python", "PostgreSQL", "Pinecone", "Azure OpenAI", "Docker", "GCP"],
    image:
      "https://res.cloudinary.com/bhoiaxss/image/upload/f_auto,q_auto,w_1200/v1789676534/qotgb4tbrsnwuwymkoly",
  },
  {
    id: "qsr-forecasting",
    company: "Softroute Info Technologies",
    title: "Junior Data Scientist",
    period: "Nov 2023 — Oct 2025",
    project: "Predictive Purchase Order System for QSR",
    kicker: "Earlier work",
    summary:
      "Weekly SKU-level demand forecasting for a quick-service restaurant chain, converted into ingredient-level purchase quantities across multiple store locations. Forecasts beat the client's manual ordering process, reducing ingredient wastage, stockouts and manual planning effort — delivered as an internal app procurement teams could act on directly, rather than reports they had to wait on.",
    highlights: [
      "Validated and cleaned store-SKU-date sales from curated SQL views — handling missing dates, store closures, data-error outliers and stockout days, and separating true zero sales from missing entries.",
      "Engineered lag, rolling-average, promotional, holiday/event and seasonality features; built ARIMA/SARIMAX models with promo and holiday regressors for stable items, and Prophet for highly seasonal, promotion-sensitive items.",
      "Validated with time-series cross-validation (RMSE, MAE, MAPE) against the client's manual forecasts, then converted item-level forecasts into ingredient quantities using recipe mappings.",
      "Built a Streamlit + Plotly app on an Azure VM where planners select category and horizon (1–4 weeks) and see quantities with upper and lower bounds, exportable to Excel — refreshed by a weekly Azure Data Factory job writing to Azure SQL.",
      "Worked with stakeholders to define what “accurate enough to act on” meant per SKU category — the modelling problem behind the modelling problem.",
    ],
    metrics: [
      { label: "forecast cadence", value: "weekly" },
      { label: "validation", value: "rolling backtest" },
    ],
    stack: ["Python", "SQL", "statsmodels", "Prophet", "Streamlit", "Azure"],
    image:
      "https://res.cloudinary.com/bhoiaxss/image/upload/f_auto,q_auto,w_1200/v1789676545/wnhqai1sqyjasc6gbbcj",
  },
];

/** Pre-data-science roles: one compact line each, no card or case study. */
export const earlierRoles = [
  {
    company: "Tech Mahindra Business Services",
    title: "Associate, Customer Support",
    period: "Apr 2021 — Jan 2022",
  },
];

// ── Independent projects ─────────────────────────────────────
export type Project = {
  slug: string;
  title: string;
  repoName: string;
  blurb: string;
  proves: string;
  featured: boolean;
  metrics: Metric[];
  stack: string[];
  repo: string;
  demo?: "acme-rag";
  /** Public, running deployment of the project. */
  liveUrl?: string;
  image?: string;
  /** Private repos hide their source link — a 404 is worse than no link. */
  isPrivate?: boolean;
};

const GH = "https://github.com/Khatalahmed/";

export const projects: Project[] = [
  {
    slug: "agentic-os",
    title: "Hostel OS — Agentic AI for PG / Hostel Operations",
    repoName: "AI-operating-system-for-PG-hostels",
    blurb:
      "What if an AI could actually operate a hostel, not just answer questions about it? An owner runs the whole property by messaging a Telegram bot or through a web dashboard. The agent picks the right MCP tool, applies role-based access, executes against live PostgreSQL and returns the result — tenants, rent, complaints, utilities and compliance.",
    proves:
      "Scale and full-stack delivery — the AI never touches the database directly, so every interface shares one controlled operational layer.",
    featured: true,
    metrics: [
      { label: "typed MCP tools", value: "~95" },
      { label: "LangGraph workflows", value: "8" },
      { label: "background agents", value: "6" },
      { label: "dashboard API", value: "5.80s → 0.63s" },
    ],
    stack: [
      "Python",
      "MCP",
      "LangGraph",
      "Azure OpenAI",
      "PostgreSQL",
      "pgvector",
      "Next.js",
      "FastAPI",
      "Azure Container Apps",
    ],
    repo: GH + "AI-operating-system-for-PG-hostels",
    isPrivate: true,
    image:
      "https://res.cloudinary.com/bhoiaxss/image/upload/f_auto,q_auto,w_1200/v1789676522/hdk5ztry1cgyqdmxnnfr",
  },
  {
    slug: "acme-support",
    title: "ACME Assist — Airline Support Agent That Safely Changes Bookings",
    repoName: "acme-ai-support",
    blurb:
      "Answers policy questions, checks flights, cancels bookings and resolves disruptions for a fictional airline — and never changes anything without the customer's “yes”. A fast classifier routes each message, the LLM decides only when the classifier is unsure, and deterministic code controls every action.",
    proves:
      "Probabilistic models route, deterministic code controls — measured end to end, with an AI quality gate in CI.",
    featured: true,
    metrics: [
      { label: "routing accuracy", value: "98.4%" },
      { label: "median routing", value: "420 ms" },
      { label: "unwanted actions", value: "0 / 60" },
      { label: "offline tests", value: "290" },
    ],
    stack: [
      "LangGraph",
      "Azure OpenAI",
      "Jev classifier",
      "MCP",
      "ChromaDB",
      "FastAPI",
      "Langfuse",
      "Azure Container Apps",
    ],
    repo: GH + "acme-ai-support",
    liveUrl: "https://acme-support.livelycliff-81dc5d47.eastus.azurecontainerapps.io",
    demo: "acme-rag",
    image:
      "https://res.cloudinary.com/bhoiaxss/image/upload/f_auto,q_auto,w_1200/v1789676496/cotfeacfavdgpbn8g2lm",
  },
  {
    slug: "commerce-assistant",
    title: "Conversational Commerce Assistant",
    repoName: "conversational-commerce-assistant",
    blurb:
      "A production-grade LLM agent over MongoDB: 35+ read-only commerce tools, SSE streaming, multi-provider failover, server-side identity enforcement, and grounding checks that trace every claim in an answer back to the tool result that produced it.",
    proves:
      "Production agent architecture — streaming, failover, and verifiable grounding.",
    featured: true,
    metrics: [
      { label: "read-only tools", value: "35" },
      { label: "transport", value: "SSE streaming" },
      { label: "grounding", value: "claim → query trace" },
    ],
    stack: ["Python", "FastAPI", "MongoDB Atlas", "Redis", "JWT", "SSE", "semantic search"],
    repo: GH + "conversational-commerce-assistant",
    image:
      "https://res.cloudinary.com/bhoiaxss/image/upload/f_auto,q_auto,w_1200/v1789676558/urclxcnwctl1tnklakl7",
  },
  {
    slug: "churn-agent",
    title: "ChurnGuard — Churn Early-Warning Agent",
    repoName: "customer_churn_alert_agent",
    blurb:
      "Spots quick-commerce customers about to leave before they do. Calibrated XGBoost decides who is at risk, a rules engine decides how urgent, a multi-agent workflow explains why, an independent verifier checks every claim against the database, and an economics step decides whether acting is worth it.",
    proves:
      "Classical ML fused with agentic verification — every layer does the job it is reliable at, and every number is measured on held-out data.",
    featured: true,
    metrics: [
      { label: "top-15 lift", value: "9.5×" },
      { label: "PR-AUC (base 0.014)", value: "0.069" },
      { label: "Brier, calibrated", value: "0.0135" },
      { label: "claims verified", value: "79 / 79" },
    ],
    stack: [
      "XGBoost",
      "SHAP",
      "LangGraph Deep Agents",
      "Azure OpenAI",
      "FastAPI",
      "Next.js",
      "Azure Container Apps",
    ],
    repo: GH + "customer_churn_alert_agent",
    isPrivate: true,
    image:
      "https://res.cloudinary.com/bhoiaxss/image/upload/f_auto,q_auto,w_1200/v1789676567/xx6gz56jwoigtzbiuedl",
  },
  {
    slug: "security-agent",
    title: "Local Security Agent — LLM Reasoning over Program Analysis",
    repoName: "security-agent",
    blurb:
      "A local AI security assessment tool for authorized testing. An AST call graph and cross-file source→sink taint tracing find the real data flows first; a local Ollama model then reasons over that evidence. Source code never leaves the machine, and nothing is confirmed without a human.",
    proves:
      "Range beyond RAG — classic program analysis plus LLM reasoning, with an evaluation that publishes its false positives and its limits.",
    featured: true,
    metrics: [
      { label: "model", value: "local 7B" },
      { label: "cloud inference", value: "none" },
      { label: "taint tracing", value: "cross-file" },
      { label: "report formats", value: "4 incl. SARIF" },
    ],
    stack: ["Python", "Ollama", "qwen2.5-coder", "AST taint analysis", "SARIF", "FastAPI", "Next.js"],
    repo: GH + "security-agent",
  },
  {
    slug: "enterprise-rag",
    title: "Enterprise RAG — Kubernetes Assistant",
    repoName: "enterprise-rag",
    blurb:
      "RAG treated as infrastructure rather than a feature: an ingestion pipeline, agentic retrieval, guardrails, an LLM gateway, and a RAGAS evaluation suite — deployed on Cloud Run.",
    proves: "RAG as a platform concern, with guardrails and automated evaluation.",
    featured: true,
    metrics: [
      { label: "evaluation", value: "RAGAS suite" },
      { label: "safety", value: "guardrails + gateway" },
      { label: "deployed", value: "Cloud Run" },
    ],
    stack: ["Python", "LangChain", "LangGraph", "Cloud Run", "RAGAS"],
    repo: GH + "enterprise-rag",
    image:
      "https://res.cloudinary.com/bhoiaxss/image/upload/f_auto,q_auto,w_1200/v1789676574/tbdunvdlwjniguujobau",
  },
  {
    slug: "hr-helpdesk",
    title: "HR Helpdesk RAG API",
    repoName: "HR_helpdesk",
    blurb:
      "Source-backed HR policy Q&A over pgvector, with CI-tested endpoints. Privacy-first by construction.",
    proves: "",
    featured: false,
    metrics: [],
    stack: ["FastAPI", "Gemini", "pgvector"],
    repo: GH + "HR_helpdesk",
  },
  {
    slug: "local-rag",
    title: "Fully Offline RAG Pipeline",
    repoName: "langchain-rag-project",
    blurb:
      "End-to-end local RAG with LangChain, Ollama, FAISS and local embeddings. No API keys, no network — 100% offline.",
    proves: "",
    featured: false,
    metrics: [],
    stack: ["LangChain", "Ollama", "FAISS"],
    repo: GH + "langchain-rag-project",
  },
];

// ── Capabilities ─────────────────────────────────────────────
const CDN = "https://res.cloudinary.com/bhoiaxss/image/upload/f_auto,q_auto,w_600";

export const skills: { group: string; items: string[]; image: string }[] = [
  {
    group: "Agents & Tooling",
    items: [
      "MCP (typed tools)",
      "LangGraph",
      "DeepAgents",
      "tool calling",
      "classifier routing + LLM fallback",
      "multi-agent verification",
    ],
    image: `${CDN}/v1789676876/pkie0q3ocdd1shwiom2e`,
  },
  {
    group: "Retrieval",
    items: [
      "Pinecone",
      "pgvector",
      "ChromaDB",
      "FAISS",
      "structure-aware chunking",
      "agentic retrieval",
    ],
    image: `${CDN}/v1789676887/skpqtrtxaussjyfxveep`,
  },
  {
    group: "Model Adaptation",
    items: [
      "QLoRA fine-tuning",
      "GGUF quantization",
      "Ollama",
      "synthetic data generation",
    ],
    image: `${CDN}/v1789676898/dh5ipa34zcvndmecjbt0`,
  },
  {
    group: "Evaluation & Safety",
    items: [
      "LLM-as-judge (calibrated)",
      "RAGAS",
      "guardrails",
      "grounding checks",
      "CI quality gates",
      "probability calibration",
      "held-out backtests",
    ],
    image: `${CDN}/v1789676908/gvewljmpugduzlc6eidd`,
  },
  {
    group: "Classical ML",
    items: ["XGBoost", "Prophet", "ARIMA / SARIMAX", "SHAP"],
    image: `${CDN}/v1789676919/p9bgkp6rritvggueevcr`,
  },
  {
    group: "Engineering",
    items: [
      "Python",
      "FastAPI",
      "PostgreSQL",
      "MongoDB",
      "Redis",
      "Docker",
      "Azure OpenAI · Container Apps",
      "GCP · Vertex AI · Cloud Run",
      "Langfuse",
      "Next.js",
    ],
    image: `${CDN}/v1789676929/q7atquocb8ftthscjl44`,
  },
];


// ── Services ──────────────────────────────────────────────────
// Each maps to work already shipped — no service listed here that
// isn't backed by a project or role above.
export type Service = {
  title: string;
  description: string;
  image: string;
};

export const services: Service[] = [
  {
    title: "RAG System Design & Grounding",
    description:
      "Retrieval architecture, chunking strategy, and grounding checks that keep answers tied to real documents — not hallucinated ones.",
    image: `${CDN}/v1789678139/mxcfggfrrmlplz6weury`,
  },
  {
    title: "Agentic Systems & MCP Tool Servers",
    description:
      "Typed tool servers and multi-agent workflows that act across a real system safely — the tool surface is the specification.",
    image: `${CDN}/v1789678148/siqfmrkqjpx8yjqpmxtw`,
  },
  {
    title: "LLM Fine-Tuning & Self-Hosted Deployment",
    description:
      "QLoRA fine-tuning, quantization, and local serving for teams who want a model they own, not a monthly API bill.",
    image: `${CDN}/v1789678156/nq6qheb6zgcrfuqlbmno`,
  },
  {
    title: "Evaluation & Safety Audits",
    description:
      "Calibrated LLM-judge harnesses, RAGAS suites, and guardrail reviews that catch regressions before your users do.",
    image: `${CDN}/v1789678165/h8rzw9nnqazn7ykcqtlb`,
  },
  {
    title: "Forecasting & Classical ML",
    description:
      "Time-series demand forecasting and procurement optimization for problems that need a number, not a chatbot.",
    image: `${CDN}/v1789678173/qj5gpxvj38zlggtyiwp8`,
  },
  {
    title: "AI MVP & Prototype Builds",
    description:
      "From a rough idea to a working, demoable system — the fastest path to proving an AI feature is worth building.",
    image: `${CDN}/v1789678182/bvgrovh3gymsfigifnyd`,
  },
];

// ── Education ─────────────────────────────────────────────────
export const education = {
  degree: "Bachelor of Engineering (B.E.)",
  field: "Civil Engineering",
  college: "University Visvesvaraya College of Engineering (UVCE)",
  university: "Bangalore University",
  location: "Bengaluru 560056",
  note: "Engineering foundations in structural analysis, mathematics and systematic problem-solving — the base I built my move into data science and AI on.",
  image: `${CDN.replace("w_600", "w_1200")}/v1789726097/llo4df6rs8bh4kffmddg`,
};
