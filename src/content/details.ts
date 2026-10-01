// Deep case-study content for /projects/[slug] and the experience pages.
// Keyed by the slug/id used in site.ts.

export type DiagramNode = {
  id: string;
  label: string;
  kind: "input" | "process" | "store" | "guard" | "output";
  detail: string;
};

export type CaseStudy = {
  problem: string;
  approach: string[];
  architecture?: {
    caption: string;
    nodes: DiagramNode[];
  };
  decisions: { title: string; body: string }[];
  /** The honest section. Empty string hides it. */
  tradeoff?: { title: string; body: string };
};

export const caseStudies: Record<string, CaseStudy> = {
  "pattern-discovery": {
    problem:
      "Enterprise customers have databases full of answers and no way to ask. Hiring an analyst per question does not scale, and a generic text-to-SQL box hallucinates joins against schemas it has never seen. The brief was ten patterns. The product needed a system that could find anything worth finding in an arbitrary customer database — and be safe enough to point at production data.",
    approach: [
      "Structure the space before touching an LLM. 13 pattern families spanning ~150 pattern types, so 'find something interesting' becomes a bounded retrieval problem rather than open-ended generation.",
      "Route deterministically. Each pattern declares whether it executes as SQL or as a Python ML script — the model never decides how something runs, only which analysis is relevant.",
      "Extract statistics before generating anything. Full-table SQL aggregates for column statistics, with sampling reserved for correlations and distributions where it is statistically defensible.",
      "Retrieve semantically. Pattern descriptions embedded at 3072 dimensions, namespace-isolated per tenant, with authoritative metadata held in PostgreSQL rather than the vector store.",
      "Generate, then validate, then sandbox. LLM-authored SQL and ML code is checked read-only, row- and time-capped, and executed inside a network-isolated Docker container with deterministic templates as fallback.",
    ],
    architecture: {
      caption:
        "Customer database in, business patterns out — with the model confined to the discovery step and never to execution.",
      nodes: [
        {
          id: "db",
          label: "Customer DB",
          kind: "input",
          detail:
            "Any customer database connects. The system reads schema and computes statistics — it never ingests, copies, or indexes the rows themselves.",
        },
        {
          id: "stats",
          label: "Statistical extraction",
          kind: "process",
          detail:
            "Full-table SQL aggregates for column statistics to avoid sample bias. Sampling is used only for correlations and distributions, where it is defensible.",
        },
        {
          id: "detectors",
          label: "16 detectors",
          kind: "process",
          detail:
            "The detector library sits over the statistical layer, identifying which of the ~150 pattern types are actually present in this schema.",
        },
        {
          id: "vector",
          label: "Vector store",
          kind: "store",
          detail:
            "Pattern descriptions embedded at 3072 dimensions, namespace-isolated per tenant. A plain-English business question retrieves relevant analyses semantically. Authoritative metadata lives in PostgreSQL.",
        },
        {
          id: "codegen",
          label: "LLM code generation",
          kind: "process",
          detail:
            "SQL and Python ML code generated per customer schema at run time, with deterministic templates as the fallback path when generation is not warranted.",
        },
        {
          id: "validator",
          label: "Validator",
          kind: "guard",
          detail:
            "Generated code is validated read-only, then row- and time-capped before it is allowed anywhere near execution.",
        },
        {
          id: "sandbox",
          label: "Isolated sandbox",
          kind: "guard",
          detail:
            "Execution happens inside a network-isolated Docker container. A runtime guard rejects any payload containing raw customer records.",
        },
        {
          id: "out",
          label: "Business patterns",
          kind: "output",
          detail:
            "Cost concentration, provider outliers, seasonal trends, drivers — surfaced to a non-technical user who asked in plain English.",
        },
      ],
    },
    decisions: [
      {
        title: "A taxonomy, not a prompt",
        body: "The obvious build is one large prompt asked to 'find insights'. It fails on evaluation: you cannot measure coverage of an unbounded output space, and you cannot tell a customer what the system can and cannot find. Enumerating 13 families and ~150 types made the problem retrievable, testable, and explainable in a sales conversation.",
      },
      {
        title: "The model proposes, Python disposes",
        body: "Generated code is never trusted. Read-only validation, row and time caps, and a network-isolated container mean the worst case of a bad generation is a failed query, not a data incident. Deterministic templates cover the common paths so generation is reserved for cases that genuinely need it.",
      },
      {
        title: "Index the schema, never the data",
        body: "The vector store holds pattern descriptions, schema and statistics. Customer rows are never embedded, never copied, never leave the customer's database. A runtime guard rejects any payload containing raw records, so privacy is a structural property rather than a policy promise.",
      },
      {
        title: "Measure what each vector is worth",
        body: "Instrumented retrieval value per vector type, found granularities contributing little, and deprecated them behind reversible config flags — cutting vector storage roughly in half with no measured retrieval loss.",
      },
    ],
  },

  "qsr-forecasting": {
    problem:
      "A quick-service retail chain was ordering on intuition across multiple store locations. Over-order and food spoils; under-order and you stock out during the rush. The question was never 'what is the most accurate model' — it was 'what is accurate enough that a procurement manager will actually change their order'.",
    approach: [
      "SKU-level forecasting rather than aggregate — procurement decisions happen per item, so a chain-level forecast is unactionable.",
      "Classical time-series (ARIMA, SARIMA, Prophet) alongside gradient boosting (XGBoost, LightGBM), with event-based, seasonal and price-sensitivity features.",
      "Backtesting on held-out periods rather than in-sample fit, because an in-sample number would have oversold the system to a client who then lost trust.",
      "Delivery through Power BI, Streamlit and Plotly dashboards so store teams could act directly instead of waiting on an analyst.",
    ],
    decisions: [
      {
        title: "Defining 'accurate enough' per SKU category",
        body: "High-volume staples and low-volume perishables have completely different cost asymmetries — a stockout on one is an inconvenience, on the other it is a lost sale. Working with stakeholders to set a per-category threshold was the modelling problem behind the modelling problem, and it shaped feature work more than model selection did.",
      },
      {
        title: "Held-out backtests over in-sample fit",
        body: "In-sample accuracy would have looked better in the deck and failed in the store. Backtesting on periods the model never saw produced a lower headline number and a system procurement actually trusted — which is the number that matters.",
      },
    ],
  },

  "acme-support": {
    problem:
      "A fine-tuned model speaks perfectly on-brand and invents policy with total confidence. In a customer-support context that is worse than a clumsy answer — it is a liability that sounds authoritative. The question is which layer fixes which failure.",
    approach: [
      "Fine-tune for tone only. QLoRA on Qwen3-4B-Instruct 4-bit, r=16 across 7 modules — 33M trainable parameters, 0.81% of the model, trained on a free Colab T4.",
      "Generate the training data deliberately: 240 pairs across 12 scenario buckets on a 4-part response template, with a resilience stack (pacing, 429 backoff, fallback model, resume) that survived two live rate-limit bursts.",
      "Quantize and self-host: merged to 16-bit, converted to GGUF f16, quantized to Q5_K_M at 2.7GB, served through Ollama on Windows CPU at zero API cost.",
      "Ground facts in RAG. Structure-aware chunking into Chroma with MiniLM embeddings turns 'invents policy' into 'cites canon'.",
      "Handle actions with tools. A router emits JSON, Python validates and executes, and a responder grounds the reply — the model never runs code.",
      "Measure it. Held-out set scored by an LLM judge on five criteria, calibrated against gold answers before the scores were trusted.",
    ],
    decisions: [
      {
        title: "Each layer fixes the previous layer's failure mode",
        body: "Fine-tuning gives tone and introduces confident fabrication. RAG pins claims to real documents and cannot handle live state. Tools handle live state and cannot phrase a reply. Stacking them in that order is not architecture for its own sake — each layer exists because the one before it fails in a specific, demonstrable way.",
      },
      {
        title: "Trust the ruler before you measure",
        body: "An LLM judge is itself a model that can be wrong. Calibrating it against gold answers first — before running it on held-out outputs — is the difference between an eval harness and a number that feels good. Most projects skip this step and report the resulting figure anyway.",
      },
      {
        title: "Local CPU inference, zero API cost",
        body: "Q5_K_M at 2.7GB runs on ordinary hardware through Ollama. The whole pipeline — fine-tune on free Colab, serve on local CPU — costs nothing to run, which makes it something anyone can reproduce rather than a demo gated behind a billing account.",
      },
    ],
    tradeoff: {
      title: "What the demo shows honestly",
      body: "The before/after comparison on the home page is the failure case reproduced deliberately. The fine-tuned model invented 'policy #4' — a document that does not exist — with perfect tone and total confidence. Publishing that failure alongside the fix is the point: the architecture is only justified because the failure is real.",
    },
  },

  "agentic-os": {
    problem:
      "Running a residential property operation is a long tail of small, constant tasks: rent, complaints, utilities, tenant records, compliance. Each is trivial. Together they consume an owner's day, and none of them justify their own application.",
    approach: [
      "Expose the whole domain as typed tools — 91 of them on an MCP server — so an agent can act across the entire operation rather than a slice of it.",
      "Meet users where they already are: Gemini-powered agents reachable over Telegram and WhatsApp, not a new app to install.",
      "Give the owner a real surface: a Next.js dashboard for the things that need to be seen rather than asked.",
    ],
    decisions: [
      {
        title: "Typed tools over prompt instructions",
        body: "Ninety-one capabilities described in a prompt is a system that fails unpredictably. Ninety-one typed tools is a system where the boundary of what the agent can do is enforced by the schema, and every call is inspectable. The tool surface is the specification.",
      },
      {
        title: "Chat as the interface, not an add-on",
        body: "Tenants and owners will not open a dashboard for a maintenance complaint. They will send a WhatsApp message. Building the agent into the channel people already use is what makes the automation actually get used.",
      },
    ],
  },

  "commerce-assistant": {
    problem:
      "An LLM agent over a real product database will happily state a price, a stock level, or a policy it never looked up. In commerce that is not a hallucination, it is a wrong answer to a paying customer.",
    approach: [
      "Thirty-five read-only tools over MongoDB — the agent can look anything up and change nothing.",
      "SSE streaming so answers appear as they are produced rather than after a long silence.",
      "Multi-provider failover, because a support surface that goes down with one vendor's API is not a support surface.",
      "Grounding checks that trace every claim in an answer back to the query that produced it.",
    ],
    decisions: [
      {
        title: "Read-only as an architectural constraint",
        body: "Every tool is read-only by construction, not by instruction. The agent cannot write, so no prompt injection, jailbreak, or model error can cause a mutation. Whatever goes wrong is a wrong answer, never a wrong database.",
      },
      {
        title: "Claims must trace to queries",
        body: "The grounding check maps each factual claim in the response back to the specific query that produced it. A claim that cannot be traced does not ship. This turns 'the model said so' into an auditable chain.",
      },
    ],
  },

  "churn-agent": {
    problem:
      "Churn models produce ranked lists nobody acts on, because a score is not a reason. And an LLM asked to explain why an account is at risk will produce a fluent, plausible, unfalsifiable story.",
    approach: [
      "XGBoost ranks accounts by risk × value, so the list is ordered by what is worth saving rather than by probability alone.",
      "A deep agent investigates each flagged account and assembles evidence.",
      "An independent verifier checks that evidence before anything reaches a human.",
      "Measured against ground truth: AUC 0.73, precision@15 of 1.00.",
    ],
    decisions: [
      {
        title: "A separate verifier, not a self-check",
        body: "Asking the investigating agent to check its own work produces agreement, not verification. An independent verifier with its own view of the evidence can actually disagree — which is the only condition under which a check means anything.",
      },
      {
        title: "risk × value, not risk",
        body: "Ranking by churn probability surfaces accounts that are likely to leave and cheap to lose. Weighting by value surfaces the ones worth a human's afternoon. The metric that matters is not who churns, it is what you save.",
      },
    ],
    tradeoff: {
      title: "What the numbers actually say",
      body: "AUC 0.73 is moderate — the model separates churners from non-churners, but not cleanly. Precision@15 of 1.00 says the top of the ranking is reliable, which is the part a human actually works. Reporting both is deliberate: the headline number alone would oversell it, and the pairing is what makes it honest.",
    },
  },

  "enterprise-rag": {
    problem:
      "Most RAG implementations are a feature: embed some documents, retrieve, generate. That works in a notebook and falls over in production, where you need ingestion that reruns, retrieval that adapts, guardrails that hold, and evaluation that catches regressions before users do.",
    approach: [
      "Treat ingestion as a pipeline with its own lifecycle rather than a one-off script.",
      "Agentic retrieval that can reformulate and re-query instead of taking the first top-k as final.",
      "Guardrails and an LLM gateway as a single controlled boundary for every model call.",
      "A RAGAS evaluation suite so retrieval quality is a tracked number, not an impression.",
      "Deployed on Cloud Run — a real environment with real cold starts and real limits.",
    ],
    decisions: [
      {
        title: "The gateway is the control point",
        body: "Routing every model call through one gateway means guardrails, fallbacks, and cost controls are enforced in a single place rather than reimplemented at each call site. It is the difference between a policy and a hope.",
      },
      {
        title: "Evaluation in the loop, not after it",
        body: "RAGAS running as a suite means a retrieval change that degrades faithfulness shows up as a failing number rather than a user complaint three weeks later.",
      },
    ],
  },
};
