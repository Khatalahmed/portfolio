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
      "Built the statistical and ML detector library over a statistical extraction layer — every pattern must pass its own statistical check before it is shown. Full-table SQL aggregates for column statistics avoid sample bias, with sampling reserved for correlations and distributions.",
      "Architected the LLM discovery layer — pattern descriptions embedded into a vector store (3072-dim, namespace-isolated per tenant) so plain-English questions retrieve relevant analyses semantically, with authoritative metadata in PostgreSQL.",
      "Built the execution engine: LLM-generated SQL and ML code per customer schema at run time, with deterministic templates as fallback — validated read-only, row- and time-capped, executed in a network-isolated Docker sandbox.",
      "Enforced privacy by design — the system indexes schema, statistics and pattern descriptions only, never customer data, with a runtime guard rejecting any payload containing raw records.",
    ],
    metrics: [
      { label: "pattern families", value: "13" },
      { label: "pattern types", value: "150+" },
      { label: "detectors built", value: "16" },
      { label: "vector storage cut", value: "~50%" },
    ],
    stack: ["Python", "PostgreSQL", "Pinecone", "Docker", "LLM code-gen", "GCP"],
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
      "SKU-level demand and price forecasting for a quick-service retail chain, enabling data-driven procurement and pricing across multiple store locations. A 22% MAPE improvement let the client optimise inventory planning, cut stockouts and reduce waste — delivered as dashboards procurement teams could act on directly, rather than reports they had to wait on.",
    highlights: [
      "Developed time-series models (ARIMA, SARIMA, Prophet, XGBoost, LightGBM) for SKU-level demand planning, engineering event-based, seasonal and price-sensitivity features.",
      "Designed end-to-end ML pipelines covering ingestion, cleaning, feature engineering, training and evaluation — backtested on held-out periods rather than in-sample fit.",
      "Built interactive dashboards in Power BI, Streamlit and Plotly so procurement and store teams could act on forecasts directly.",
      "Worked with stakeholders to define what “accurate enough to act on” meant per SKU category — the modelling problem behind the modelling problem.",
    ],
    metrics: [
      { label: "MAPE improvement", value: "22%" },
      { label: "validation", value: "held-out backtest" },
    ],
    stack: ["Python", "Prophet", "XGBoost", "LightGBM", "Power BI", "Streamlit"],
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
  image?: string;
  /** Private repos hide their source link — a 404 is worse than no link. */
  isPrivate?: boolean;
};

const GH = "https://github.com/Khatalahmed/";

export const projects: Project[] = [
  {
    slug: "agentic-os",
    title: "Agentic OS for Residential Property Ops",
    repoName: "AI-operating-system-for-PG-hostels",
    blurb:
      "An AI operating system for a residential property business: Gemini-powered agents reachable over Telegram and WhatsApp, backed by a 91-tool MCP server and a Next.js owner dashboard. Automates tenants, rent, complaints, utilities and compliance.",
    proves: "Scale and full-stack delivery — the largest tool surface I have built.",
    featured: true,
    metrics: [
      { label: "typed MCP tools", value: "91" },
      { label: "channels", value: "Telegram · WhatsApp" },
      { label: "surface", value: "agents + dashboard" },
    ],
    stack: ["Python", "MCP", "Gemini", "Next.js", "FastAPI"],
    repo: GH + "AI-operating-system-for-PG-hostels",
    isPrivate: true,
    image:
      "https://res.cloudinary.com/bhoiaxss/image/upload/f_auto,q_auto,w_1200/v1789676522/hdk5ztry1cgyqdmxnnfr",
  },
  {
    slug: "acme-support",
    title: "ACME Airlines Support AI",
    repoName: "acme-ai-support",
    blurb:
      "A hybrid support agent built on one argument: fine-tuning teaches a model how to speak, not what is true. Tone comes from a QLoRA fine-tune, facts from RAG, actions from tools — each layer fixing the failure mode of the one before it, then measured.",
    proves:
      "Fine-tuning, and knowing when not to. Plus an eval harness calibrated on gold answers before it is trusted.",
    featured: true,
    metrics: [
      { label: "trainable params", value: "33M (0.81%)" },
      { label: "served", value: "Q5_K_M · 2.7 GB · CPU" },
      { label: "API cost", value: "$0" },
    ],
    stack: ["Qwen3-4B", "QLoRA", "Ollama", "ChromaDB", "FastAPI", "LLM-judge"],
    repo: GH + "acme-ai-support",
    demo: "acme-rag",
    image:
      "https://res.cloudinary.com/bhoiaxss/image/upload/f_auto,q_auto,w_1200/v1789676496/cotfeacfavdgpbn8g2lm",
  },
  {
    slug: "commerce-assistant",
    title: "Conversational Commerce Assistant",
    repoName: "conversational-commerce-assistant",
    blurb:
      "A production-grade LLM agent over MongoDB: 35 read-only tools, SSE streaming, multi-provider failover, and grounding checks that trace every claim in an answer back to the query that produced it.",
    proves:
      "Production agent architecture — streaming, failover, and verifiable grounding.",
    featured: true,
    metrics: [
      { label: "read-only tools", value: "35" },
      { label: "transport", value: "SSE streaming" },
      { label: "grounding", value: "claim → query trace" },
    ],
    stack: ["Python", "FastAPI", "MongoDB", "async", "RAG"],
    repo: GH + "conversational-commerce-assistant",
    image:
      "https://res.cloudinary.com/bhoiaxss/image/upload/f_auto,q_auto,w_1200/v1789676558/urclxcnwctl1tnklakl7",
  },
  {
    slug: "churn-agent",
    title: "Churn Early-Warning System",
    repoName: "customer_churn_alert_agent",
    blurb:
      "XGBoost ranks accounts by risk × value, then a deep agent investigates each one and an independent verifier checks its evidence before anything reaches a human. Measured against ground truth, not vibes.",
    proves: "Classical ML fused with agentic verification — and honest measurement.",
    featured: true,
    metrics: [
      { label: "AUC", value: "0.73" },
      { label: "precision@15", value: "1.00" },
      { label: "verification", value: "independent agent" },
    ],
    stack: ["XGBoost", "SHAP", "LangGraph", "DeepAgents", "Python"],
    repo: GH + "customer_churn_alert_agent",
    image:
      "https://res.cloudinary.com/bhoiaxss/image/upload/f_auto,q_auto,w_1200/v1789676567/xx6gz56jwoigtzbiuedl",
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
      "held-out backtests",
    ],
    image: `${CDN}/v1789676908/gvewljmpugduzlc6eidd`,
  },
  {
    group: "Classical ML",
    items: ["XGBoost", "LightGBM", "Prophet", "ARIMA / SARIMA", "SHAP"],
    image: `${CDN}/v1789676919/p9bgkp6rritvggueevcr`,
  },
  {
    group: "Engineering",
    items: [
      "Python",
      "FastAPI",
      "PostgreSQL",
      "MongoDB",
      "Docker",
      "GCP · Vertex AI · Cloud Run",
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
