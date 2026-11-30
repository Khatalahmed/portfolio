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
      "Structure the space before touching an LLM. 13 pattern families spanning 150+ pattern types, so 'find something interesting' becomes a bounded retrieval problem rather than open-ended generation.",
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
          label: "14 detectors",
          kind: "process",
          detail:
            "The detector library sits over the statistical layer, identifying which of the 150+ pattern types are actually present in this schema.",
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
        body: "The obvious build is one large prompt asked to 'find insights'. It fails on evaluation: you cannot measure coverage of an unbounded output space, and you cannot tell a customer what the system can and cannot find. Enumerating 13 families and 150+ types made the problem retrievable, testable, and explainable in a sales conversation.",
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
      "A quick-service restaurant chain was ordering ingredients on intuition across multiple store locations. Over-order and food spoils; under-order and you stock out during the rush. The question was never 'what is the most accurate model' — it was 'what is accurate enough that a procurement manager will actually change their order'.",
    approach: [
      "SKU-level forecasting rather than aggregate — procurement decisions happen per item, so a chain-level forecast is unactionable. Item forecasts were then converted to ingredient quantities using recipe mappings.",
      "Clean before modelling: missing dates and store closures handled separately, data errors corrected, stockout days flagged because recorded sales understate true demand — while festival and promotion spikes were kept as real demand.",
      "Match the model to the demand: ARIMA/SARIMAX with promo and holiday regressors for stable items, Prophet for highly seasonal or promotion-sensitive ones.",
      "Time-series cross-validation (RMSE, MAE, MAPE) against the client's manual forecasts, rather than in-sample fit, because an in-sample number would have oversold the system to a client who then lost trust.",
      "Delivery through a Streamlit + Plotly app on an Azure VM, refreshed weekly by Azure Data Factory from Azure SQL, with prediction bounds and Excel export so planners could act directly instead of waiting on an analyst.",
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
      "Most chatbot demos answer questions. Real support agents take actions — cancel a ticket, refund a fare, rebook a flight — and that is where things go wrong: the model misreads “what happens if I cancel?”, promises a refund the policy does not allow, or acts on someone else's booking. Putting an LLM in front of every decision also adds latency, cost and variability.",
    approach: [
      "Route with a specialist first. A fast Jev classifier reads intent and risk signals in ~0.4 s; only when it is under 60% sure does an LLM router decide. Both paths feed the same workflows.",
      "Answer policy questions with RAG over five policy documents (ChromaDB, MiniLM embeddings, top 5 sections). Every number in an answer must appear in the retrieved policy text.",
      "Resolve disruptions with a LangGraph agent — assess, options, choice, propose — that pauses for the customer with interrupt() and SQLite checkpoints.",
      "Make the tool layer the safety boundary. Entitlements are calculated in code, ownership is checked before a booking is visible, and every change becomes a pending action that runs only after an explicit “yes”, re-validated at execution and protected against double-confirmation.",
      "Expose the same capabilities over MCP, with human approval — another entry point, not a way around the controls.",
      "Measure everything in CI: 290 offline tests on every push, plus a weekly AI quality gate with five zero-tolerance checks (0 unwanted actions, 100% action and escalation recall, 100% grounded numbers, 100% refusals).",
    ],
    decisions: [
      {
        title: "LLMs for ambiguity, a classifier for the predictable",
        body: "On 150 labelled messages × 3 runs, the LLM router alone scored 96.4% at a 3.2 s median and the Jev classifier alone 96.2% at ~0.4 s. Jev with an LLM fallback scored 98.4% at 420 ms, asking the LLM for only 13.3% of messages. The interesting result is not that the classifier replaced the LLM — it is that a specialised first pass plus selective fallback beat either alone.",
      },
      {
        title: "The router is not the safety layer",
        body: "A router can still be wrong — about 1.3 wrong cancellation decisions per benchmark run. None of them can become a real action, because routing is followed by deterministic controls: ownership, server-side confirmation expiring after 5 minutes, re-validation, idempotent execution and an append-only audit log. Across 60 end-to-end conversations: 0 unwanted actions, 18/18 required actions and 9/9 hand-offs.",
      },
      {
        title: "Measure, change, measure again",
        body: "An LLM-written opening line took 15.7 s of a 16.3 s request and a guardrail discarded it every time; writing it in code took the request from 16.25 s to 0.49 s and the cost per reply from $0.0042 to $0.00002. Router fixes were tested on held-out messages written before the change, so a fix could not be tuned to its test.",
      },
      {
        title: "Where it started: fine-tuning teaches tone, not facts",
        body: "Version one was a study of the whole LLM lifecycle: 240 synthetic training pairs, a QLoRA fine-tune of Qwen3-4B on a free Colab T4, quantised to GGUF and served on CPU through Ollama. The fine-tuned model spoke perfectly on-brand and confidently cited a “policy #4” that does not exist. RAG fixed it — and that lesson shaped everything after. The local model is still supported as a backend.",
      },
    ],
    tradeoff: {
      title: "Where the LLM still wins",
      body: "The production router does not win everywhere. The LLM router alone did better on typos and prompt-injection-style tool manipulation (96.7% vs 76.7%), and on cancel and refund edge cases. That is kept visible rather than averaged away — and it is exactly why every wrong cancel decision is stopped by the confirmation step, not by the router.",
    },
  },

  "agentic-os": {
    problem:
      "Running a residential property operation is a long tail of small, constant tasks: rent, complaints, utilities, tenant records, compliance. Each is trivial. Together they consume an owner's day, and none of them justify their own application.",
    approach: [
      "Expose the whole domain as typed tools — ~95 of them on an MCP server — so an agent can act across the entire operation rather than a slice of it.",
      "Run multi-step processes such as admission, checkout and disputes as 8 LangGraph workflows, and the recurring work as 6 background agents.",
      "Meet people where they already are: an Azure OpenAI agent reachable over Telegram, with Whisper for voice notes and vision/OCR for photographed documents and payment screenshots.",
      "Answer policy questions with RAG over pgvector, from the same PostgreSQL that holds the operational data.",
      "Give the owner a real surface: a Next.js + FastAPI dashboard for the things that need to be seen rather than asked.",
    ],
    decisions: [
      {
        title: "The AI never touches the database",
        body: "Every request flows User → AI → MCP → tool → PostgreSQL → result. The model chooses a tool; the tool, with its role-based boundaries and audit trail, does the work. That gives Telegram, the dashboard and any future interface the same operational layer instead of separate implementations of the same business logic.",
      },
      {
        title: "Typed tools over prompt instructions",
        body: "Ninety-odd capabilities described in a prompt is a system that fails unpredictably. Ninety-odd typed tools is a system where the boundary of what the agent can do is enforced by the schema, and every call is inspectable. The tool surface is the specification.",
      },
      {
        title: "Chat as the interface, not an add-on",
        body: "Tenants and owners will not open a dashboard for a maintenance complaint. They will send a message. Building the agent into the channel people already use is what makes the automation actually get used.",
      },
    ],
    tradeoff: {
      title: "The deployment lesson",
      body: "The same dashboard API took 5.80 s. Moving PostgreSQL closer to the application brought it to 0.63 s — roughly 9× faster with no code change. The slowest part of an AI system is often not the model.",
    },
  },

  "commerce-assistant": {
    problem:
      "An LLM agent over a real product database will happily state a price, a stock level, or a policy it never looked up. In commerce that is not a hallucination, it is a wrong answer to a paying customer.",
    approach: [
      "Thirty-five-plus read-only tools over MongoDB Atlas — order tracking, product discovery, carts, coupons, recommendations, sellers and preferences. The agent can look anything up and change nothing.",
      "JWT authentication with identity enforced server-side, Redis for session state and caching, and embeddings for semantic product search.",
      "SSE streaming so answers appear as they are produced rather than after a long silence.",
      "Multi-provider failover, because a support surface that goes down with one vendor's API is not a support surface.",
      "Grounding checks that trace every claim in an answer back to the tool result that produced it, plus automated tests for behaviour, security invariants, integrations and LLM evaluation.",
    ],
    decisions: [
      {
        title: "Read-only as an architectural constraint",
        body: "Every tool is read-only by construction, not by instruction. The agent cannot write, so no prompt injection, jailbreak, or model error can cause a mutation. Whatever goes wrong is a wrong answer, never a wrong database.",
      },
      {
        title: "The model only sees what it needs",
        body: "Data reaches the model through a fixed pipeline: authenticated identity → tool authorization → field allowlisting → database projection → sanitization → result trimming → LLM. User-level isolation is a property of the pipeline, so the model cannot leak another customer's data it was never given.",
      },
      {
        title: "Claims must trace to queries",
        body: "The grounding check maps each factual claim in the response back to the specific query that produced it. A claim that cannot be traced does not ship. This turns 'the model said so' into an auditable chain.",
      },
    ],
  },

  "churn-agent": {
    problem:
      "Churn rarely starts with an uninstall. It starts quietly — cancelled orders, unresolved tickets, falling ratings, delivery and payment frustrations, fading engagement. Churn models turn that into ranked lists nobody acts on, because a score is not a reason. And an LLM asked to explain why a customer is at risk will produce a fluent, plausible, unfalsifiable story.",
    approach: [
      "ML decides who. Calibrated XGBoost scores customers using only data available before the prediction date, so nothing leaks from the future.",
      "Code decides how urgent. A deterministic rules engine assigns HIGH, MEDIUM or LOW — no LLM guessing risk levels.",
      "Agents explain why. A multi-agent workflow investigates orders, tickets and reviews to say what went wrong for each customer.",
      "A verifier checks the evidence. Every fact and claim in the explanations is checked against the database — all 90 facts and 79 claims matched, and the agent trajectories passed 9/9 rules.",
      "Economics decides whether to act: churn probability × margin at risk × assumed uplift − intervention cost.",
    ],
    decisions: [
      {
        title: "A separate verifier, not a self-check",
        body: "Asking the investigating agent to check its own work produces agreement, not verification. An independent verifier with its own view of the data can actually disagree — which is the only condition under which a check means anything.",
      },
      {
        title: "Each layer does the job it is reliable at",
        body: "A production AI system should not be LLM → answer → trust. It should be data → ML → shortlist → AI investigation → verification → decision → economics → experiment. The model is used for the one step that needs language — explaining — and nowhere it would be guessing.",
      },
      {
        title: "The surprise: silence is not dissatisfaction",
        body: "The intuitive rule “no order in 14 days” performed worse than random. It flagged 353 customers and caught none of the 35 who churned. Testing the obvious heuristic against held-out data, instead of building on it, is what the evaluation is for.",
      },
    ],
    tradeoff: {
      title: "What the numbers actually say",
      body: "The data is synthetic, generated by a simulator I built — the point is the engineering and evaluation, not real business results. On held-out data the top 15 customers were 9.5× more likely to churn than random, and calibration took the Brier score from 0.1020 to 0.0135. PR-AUC is 0.069: low in absolute terms, but about 5× the 0.014 base rate. Reporting it next to the lift is deliberate — the headline number alone would oversell it.",
    },
  },

  "security-agent": {
    problem:
      "Asking an LLM to “find the bugs” in a codebase produces confident findings that do not survive review — and sending proprietary source code to a hosted model is a non-starter for many teams. The question is whether a small local model can do useful security reasoning if it is given real evidence instead of a whole repository.",
    approach: [
      "Program analysis first. An AST call graph and cross-file source→sink taint tracing identify the actual data flows before any model is involved.",
      "The local model reasons over that evidence. qwen2.5-coder:7b runs through Ollama — no cloud inference, no API keys, and the source code stays on the machine.",
      "A skill library of per-vulnerability-class methodologies, with cross-skill de-duplication so two skills reporting one bug produce one finding.",
      "Human-in-the-loop by design: every finding stays a candidate until a person confirms it. Live-target scanning is refuse-by-default unless the host is on an authorized scope list.",
      "Developer-friendly output: Markdown, JSON, HTML and SARIF reports for CI workflows, behind a thin Next.js + FastAPI UI with no security logic in the browser.",
    ],
    decisions: [
      {
        title: "Make the AI earn the finding",
        body: "Cross-file taint is the core: user input can be traced from app.py through a helper into os.popen() and reported as a candidate command injection, reconstructed from real program analysis rather than the model's guess. The model's job is to judge that evidence, not to discover everything on its own.",
      },
      {
        title: "Let taint veto the broad scanner",
        body: "The per-file scanner over-flags code that is correctly defended elsewhere. When the taint engine judges a source→sink chain neutralized — an exact-host allowlist, an argument validator — the broad finding on that chain is suppressed. On a correctly-defended SSRF fixture that took false positives from 2 to 0.",
      },
    ],
    tradeoff: {
      title: "A research project, not a production scanner",
      body: "On small synthetic fixtures the 7B model found every planted bug with zero false positives on clean code. On real framework code it struggled: a pilot on real CVE fix pairs showed the taint engine does not yet recognize web-framework request objects or CLI arguments as sources, and the broad scanner flagged a safe argv subprocess call. Those limits are documented in the repo rather than hidden — evaluation is a feature, not a flex.",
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
