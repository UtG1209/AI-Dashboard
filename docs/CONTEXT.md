# AI Dashboard — Vision & Context

Paste this file at the start of a new session to re-orient Claude quickly.

---

## Original Description (verbatim from user)

"Keep a track on the top AI companies and startups from news and whatever is going on in the world. There is a lot going on. Create a dashboard with tabs like Anthropic, Google, Meta, Amazon, Microsoft etc, and inside each — which company has released what something new, new products, new models etc. All news should be tracked.

There should be a tab which would look at job openings in the world and check what is the most sought after skills.

There will be a learning tab in which new concepts and article links will be updated. Like the Anthropic course, Daily Dose of Data Science, or some skill is required according to JDs of jobs — YouTube playlists and books will be there under that skill.

My CV will be uploaded in it as well which will be changed by another tab according to the JD of the job I am applying to."

---

## Companies / Tabs to Track

| Company | Slug | Notes |
|---------|------|-------|
| Anthropic | `anthropic` | Priority company, Claude models |
| Google | `google` | Gemini, DeepMind, Vertex AI |
| Meta | `meta` | LLaMA models, open-source releases |
| Amazon | `amazon` | AWS Bedrock, Alexa AI |
| Microsoft | `microsoft` | Azure OpenAI, Copilot |
| OpenAI | `openai` | GPT models, o-series |
| xAI | `xai` | Grok models |
| Mistral | `mistral` | European open-weight models |
| Cohere | `cohere` | Enterprise LLMs |
| Hugging Face | `huggingface` | Open-source hub, datasets |

More companies can be added via `src/data/companies.json` — no code changes needed.

---

## Feature List

### Tab 1 — Company News + Ecosystem
Each company tab has two sections:

**News Feed**
- Per-company news feed: title, source, date, link
- Badge for news type: Model Release, Product Launch, Funding, Research, Hiring
- Auto-refresh every 30 min; manual refresh button
- Search/filter within a company's news
- Mark items as read / bookmark

**Ecosystem Panel** (per company — manually curated, updated as things launch)
- Tools, SDKs, plugins, extensions, CLIs, and platforms each company offers
- Each item: name, what it does, link, difficulty level, free/paid

| Company | AI / Model Ecosystem | Cloud & Infrastructure |
|---------|---------------------|----------------------|
| **Anthropic** | Claude Code, MCP servers, Plugins marketplace, Claude API, Anthropic SDK, Sonnet/Opus/Haiku | — (no cloud platform) |
| **Google** | Gemini API, AI Studio, Gemini CLI, AntiGravity, Project Astra, Gemma (open models), DeepMind research, NotebookLM | GCP, Vertex AI, Google Kubernetes Engine (GKE), Cloud Run, Firebase, BigQuery |
| **Meta** | LLaMA models, llama.cpp, Ollama, Meta AI API, PyTorch, FAISS | — (open source focused) |
| **OpenAI** | GPT API, Assistants API, GPT Store, Whisper, DALL-E, Sora, Codex, Operator | Azure OpenAI (via Microsoft partnership) |
| **Microsoft** | GitHub Copilot, Copilot Studio, Copilot extensions, Phi models, Bing AI | Azure — AKS (Kubernetes), App Service, Azure OpenAI, Azure Functions, Azure DevOps, Blob Storage, Azure ML |
| **Amazon** | AWS Bedrock, Amazon Q Developer, Titan models, Nova models, Rekognition, Polly, Lex | AWS — EC2, S3, Lambda, EKS (Kubernetes), ECS, SageMaker, Elastic Beanstalk, CloudFront, RDS, DynamoDB |
| **xAI** | Grok API, Grok models, Aurora (image gen) | — |
| **Mistral** | Mistral API, Le Chat, open-weight models, Codestral | — |
| **Cohere** | Cohere API, Command models, Embed, Rerank, Compass | — |
| **Hugging Face** | Model Hub, Spaces, Datasets, Transformers library, Inference API, PEFT | — |

---

### Cross-Cutting Tools (required regardless of company)

These are not owned by any single company but are essential skills across all cloud platforms and AI engineering roles. Tracked in the **Deployment Lab** tab and **Learning Hub**.

| Category | Tools |
|----------|-------|
| **Containers** | Docker, Docker Compose, Docker Hub |
| **Orchestration** | Kubernetes (K8s), AKS (Azure), EKS (AWS), GKE (Google), Helm |
| **CI/CD** | GitHub Actions, GitLab CI, Jenkins, CircleCI |
| **Version Control** | Git, GitHub, GitLab |
| **Infrastructure as Code** | Terraform, Pulumi, AWS CDK, Bicep (Azure) |
| **Monitoring** | Grafana, Prometheus, Datadog, CloudWatch |
| **Hosting / PaaS** | Vercel, Netlify, Railway, Render, Fly.io, Heroku |
| **Networking** | Nginx, Cloudflare, Load balancers, DNS, SSL/TLS |
| **Serverless** | AWS Lambda, Azure Functions, Google Cloud Functions, Cloudflare Workers |
| **Databases** | PostgreSQL, Redis, MongoDB, Supabase, PlanetScale |

### Tab 2 — Job Market
- Aggregated job listings (via Adzuna API or similar)
- Skills frequency chart: what skills appear most in AI job postings
- Filter by role (MLE, Data Scientist, AI Engineer, Research Scientist)
- Filter by location / remote
- Salary range display where available
- Link out to original job posting

### Tab 3 — Learning Hub
- Resources organized by skill — see full skill list below
- Resource types: Course, YouTube Playlist, Book, Article, Tool
- Manually curated + can add new items from UI
- Tag system for cross-skill resources
- "Required for jobs" tag — auto-populated from Job Market skills analysis
- Progress tracking (Not started / In progress / Done)
- Pinned resources section

**Skill Categories to Cover:**

| Category | Skills |
|----------|--------|
| **AI / LLMs** | Prompt Engineering, Fine-tuning, RAG, LLM APIs, Agents, MCP |
| **Data Science** | Python, Pandas, NumPy, Scikit-learn, Statistics, A/B Testing |
| **Data Engineering** | PySpark, Apache Hive, Snowflake, dbt, Airflow, Kafka, Delta Lake |
| **Cloud Data Platforms** | BigQuery (GCP), Redshift (AWS), Azure Synapse, Databricks |
| **MLOps** | MLflow, Kubeflow, SageMaker, model serving, monitoring, drift detection |
| **Databases** | PostgreSQL, Redis, MongoDB, Supabase, vector databases (Pinecone, Weaviate) |
| **Deployment** | Docker, Kubernetes, GitHub Actions, Vercel, AWS, Azure, Terraform |
| **Visualization** | Matplotlib, Seaborn, Plotly, Tableau, Power BI |
| **Claude Ecosystem** | Claude Code, MCP servers, Claude plugins, Anthropic SDK |

### Tab 4 — CV Manager
- Upload or paste CV as plain text
- Paste a job description
- Click "Tailor CV" — Claude rewrites CV to match JD keywords and priorities
- Side-by-side diff view: original vs tailored
- Download tailored CV as `.txt` or copy to clipboard
- History of past tailored versions (keyed by JD snippet + date)

### Tab 5 — Deployment Lab
Everything needed to go from code on a laptop to running in production.

**Platform Cards** — one card per platform:
- Vercel, Netlify, Railway, Render, Fly.io, Cloudflare Pages (PaaS / easy hosting)
- AWS (EC2, S3, Lambda, EKS, Elastic Beanstalk, SageMaker)
- Azure (App Service, AKS, Azure Functions, Azure DevOps, Blob Storage)
- GCP (Cloud Run, GKE, Firebase, BigQuery, Vertex AI)
- Each card: what it's for · free tier · difficulty · best for · link to docs

**Cross-Cutting Tool Cards** — essential tools used everywhere:
- Docker + Docker Compose (containers)
- Kubernetes + AKS / EKS / GKE (orchestration)
- GitHub + GitHub Actions (version control + CI/CD)
- Terraform / Pulumi (infrastructure as code)
- Nginx, Cloudflare (networking + DNS)
- Grafana, Prometheus (monitoring)

**Concept Cards** — bite-sized explanations:
- DNS, CDN, reverse proxy, SSL/TLS, load balancing
- Environment variables, secrets management
- Serverless vs containers vs VMs
- CI/CD pipeline anatomy

**Skill Path** — Beginner → Intermediate → Advanced roadmap:
- Beginner: GitHub → Vercel → Docker basics → GitHub Actions
- Intermediate: Kubernetes → Terraform → AWS/Azure fundamentals
- Advanced: Multi-cloud, service mesh, observability, cost optimisation

**Personal Deployment Log** — track what you've deployed, where, and lessons learned

**Project Ideas** — step-by-step guides for deploying this dashboard, a FastAPI, a Next.js app

---

## Decisions Already Made

| Decision | Choice | Reason |
|----------|--------|--------|
| Framework | React + Vite | Standard, fast, good ecosystem |
| Styling | Tailwind CSS | Rapid iteration, no CSS files to manage |
| State management | Zustand | Simpler than Redux, good for this scale |
| News source | NewsAPI.org | Free tier, easy query-by-keyword |
| AI model | claude-sonnet-4-6 | Best balance of speed + quality for CV tailoring |
| Persistence | localStorage + IndexedDB | localStorage for news cache (fast). IndexedDB for CV history, bookmarks, learning progress (no quota). See GOTCHAS.md — localStorage alone will hit 5MB cap. |
| No auth | — | Personal local tool, no login needed for now |
| No database (yet) | localStorage → Supabase | Start with browser storage. Migrate to Supabase (free Postgres) when deployed or when data grows. Migration trigger points documented in GOTCHAS.md. |
| Job data | Adzuna API (free tier) | Has skill/keyword extraction in listings |

---

## What Has Been Built So Far

- [x] CLAUDE.md — onboarding doc
- [x] CONTEXT.md — this file
- [x] GOTCHAS.md — pitfall log
- [ ] Vite + React scaffold
- [ ] Tailwind setup
- [ ] Navbar + routing
- [ ] Company News tab
- [ ] Job Market tab
- [ ] Learning Hub tab
- [ ] CV Manager tab
- [ ] Deployment Lab tab

Update the checklist above as features are completed.
