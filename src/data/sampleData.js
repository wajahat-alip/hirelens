/**
 * Preloaded enterprise Job Descriptions and 6 realistic sample candidate resumes.
 * Switching between JDs or adjusting rubric weights immediately re-ranks the pool.
 */

export const SAMPLE_JOB_DESCRIPTIONS = [
  {
    id: 'jd-fullstack',
    title: 'Senior Full-Stack Engineer',
    department: 'Core Platform Engineering',
    location: 'Hybrid / Remote (US & EU)',
    mustHaveSkills: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'AWS', 'Docker'],
    niceToHaveSkills: ['Next.js', 'GraphQL', 'Redis', 'CI/CD', 'Automated Testing'],
    minYears: 4,
    weights: {
      skills: 55,
      experience: 25,
      impact: 20,
    },
    description: `Senior Full-Stack Engineer — Core Platform Engineering

Overview:
We are hiring a Senior Full-Stack Engineer to own end-to-end architecture across our customer-facing SaaS workspace and high-throughput Node.js platform APIs.

Required Qualifications (Must-Have):
- 4+ years of production full-stack engineering experience shipping B2B web software
- Deep fluency with React, TypeScript, and modern browser state management
- Production backend experience building APIs and background jobs with Node.js and PostgreSQL
- Practical cloud infrastructure experience on AWS (ECS, RDS, Lambda, or S3) and Docker containerization
- Demonstrated track record of measurable performance, reliability, or revenue impact

Preferred / Nice-to-Have:
- Next.js App Router, GraphQL API design, and Redis caching patterns
- Automated Testing with Playwright, Vitest, or Jest and GitHub Actions CI/CD pipelines`,
  },
  {
    id: 'jd-ai-automation',
    title: 'AI Automation Developer',
    department: 'Applied AI & Internal Systems',
    location: 'Remote',
    mustHaveSkills: ['Python', 'LLM APIs', 'RAG', 'LangChain', 'REST APIs', 'Workflow Automation'],
    niceToHaveSkills: ['FastAPI', 'Vector Databases', 'Docker', 'TypeScript', 'Prompt Engineering'],
    minYears: 2,
    weights: {
      skills: 55,
      experience: 20,
      impact: 25,
    },
    description: `AI Automation Developer — Applied AI & Internal Systems

Overview:
Design, build, and evaluate production AI workflows, document intelligence pipelines, and multi-system automations connecting enterprise CRM, ERP, and support tooling.

Required Qualifications (Must-Have):
- 2+ years of hands-on software engineering or automation experience in Python
- Production experience integrating LLM APIs (OpenAI, Anthropic Claude, or Gemini) with structured outputs
- Hands-on RAG architecture experience (chunking, hybrid retrieval, citations, and evaluation)
- Proficiency with LangChain or LangGraph and reliable REST APIs / webhook integrations
- Experience building deterministic Workflow Automation pipelines (n8n, Temporal, Airflow, or Celery)

Preferred / Nice-to-Have:
- FastAPI microservices and Vector Databases (pgvector, Pinecone, or Qdrant)
- Docker deployment, TypeScript tooling, and disciplined Prompt Engineering eval harnesses`,
  },
];

export const SAMPLE_CANDIDATES = [
  {
    id: 'cand-elena',
    fileName: 'Elena_Rostova_Senior_FullStack.pdf',
    fileType: 'sample-pdf',
    uploadedAt: '2026-12-25T16:10:00Z',
    rawText: `ELENA ROSTOVA
Senior Full-Stack Engineer
elena.rostova@proton.me | github.com/erostova | linkedin.com/in/elena-rostova | Zurich, Switzerland

SUMMARY
Full-stack systems engineer with 6+ years of production experience building high-throughput B2B billing platforms, TypeScript web applications, and resilient AWS cloud architectures.

EXPERIENCE

Staff Full-Stack Engineer — Northstar Ledger Systems
Mar 2022 - Present
- Architected React 19 and TypeScript multi-tenant financial workspace serving 140,000 monthly active accounts generating $18M ARR.
- Re-engineered Node.js checkout and reconciliation microservices backed by PostgreSQL and Redis, reducing p95 API latency by 47% (from 340ms to 180ms).
- Containerized 14 backend services with Docker on AWS ECS and RDS Multi-AZ, cutting monthly infrastructure spend by $64,000 while maintaining 99.98% uptime.
- Led migration to GitHub Actions CI/CD with Playwright and Vitest automated testing suites, cutting release pipeline build times by 62% and lowering production regressions by 71%.
- Designed GraphQL federation layer and Next.js analytics portal used by 320 enterprise finance controllers.

Software Engineer — Kestrel Cloud Analytics
Jun 2019 - Feb 2022
- Built reusable React and TypeScript design system across 4 web products, accelerating feature delivery by 35%.
- Developed Node.js and PostgreSQL ingestion pipelines processing 2.4M daily webhook events with idempotent retry queues.
- Deployed containerized staging environments via Docker and AWS Lambda workers for automated report rendering.

PROJECTS
- QueryTrace Open Source (github.com/erostova/querytrace): PostgreSQL query-plan visualizer in TypeScript and React with 1,400+ GitHub stars.

TECHNICAL SKILLS
Frontend: React, TypeScript, Next.js, Tailwind CSS, GraphQL
Backend & Data: Node.js, Express, PostgreSQL, Redis, REST APIs
Cloud & DevOps: AWS (ECS, RDS, Lambda, S3), Docker, GitHub Actions CI/CD, Playwright, Vitest

EDUCATION
M.Sc. Computer Science — ETH Zurich (2019)`,
  },
  {
    id: 'cand-marcus',
    fileName: 'Marcus_Chen_AI_Automation.pdf',
    fileType: 'sample-pdf',
    uploadedAt: '2026-12-25T16:12:00Z',
    rawText: `MARCUS CHEN
Applied AI & Automation Engineer
m.chen.dev@gmail.com | github.com/marcuschen-ai | marcuschen.dev | Toronto, Canada

SUMMARY
Applied AI developer with 4.5 years of experience architecting production LLM pipelines, enterprise RAG search systems, and high-reliability workflow automation in Python.

EXPERIENCE

Senior AI Automation Engineer — Meridian Ops AI
May 2023 - Present
- Built LangChain and LangGraph multi-step agent pipelines calling OpenAI and Anthropic Claude LLM APIs with strict JSON schema validation and fallback routing.
- Engineered hybrid RAG retrieval platform using Python, FastAPI, and pgvector + Pinecone vector databases, improving retrieval precision@5 from 0.64 to 0.91 across 480,000 policy documents.
- Deployed n8n and Temporal workflow automation orchestrating Zendesk, Salesforce, and Slack webhooks, automating 82% of Tier-1 support triage across 45,000 monthly tickets and saving $420k/yr.
- Built automated prompt engineering evaluation harness tracking hallucination rates and cutting document extraction latency by 58% using Dockerized worker pools.

Backend Software Engineer — Clearline Logistics
Jan 2021 - Apr 2023
- Developed Python FastAPI and TypeScript REST APIs integrating 18 carrier ERP systems and customs brokerage webhooks with 99.6% SLA compliance.
- Automated invoice anomaly detection workflows with Celery queues and PostgreSQL, eliminating 1,100 hours of manual finance review per quarter.
- Packaged internal microservices with Docker and GitHub Actions CI/CD for predictable zero-downtime releases.

PROJECTS
- EvalBench CLI (github.com/marcuschen-ai/evalbench): Open-source prompt engineering regression suite for RAG and function calling workflows.

TECHNICAL SKILLS
AI & Automation: Python, LLM APIs (OpenAI, Claude, Gemini), RAG, LangChain, LangGraph, n8n, Temporal, Prompt Engineering
Backend & Data: FastAPI, REST APIs, Vector Databases (Pinecone, pgvector, Qdrant), PostgreSQL, TypeScript, Docker

EDUCATION
B.A.Sc. Computer Engineering — University of Waterloo (2020)`,
  },
  {
    id: 'cand-sofia',
    fileName: 'Sofia_Lindqvist_FullStack_AI.pdf',
    fileType: 'sample-pdf',
    uploadedAt: '2026-12-25T16:15:00Z',
    rawText: `SOFIA LINDQVIST
Full-Stack & AI Systems Developer
sofia.lindqvist@kth-alumni.se | github.com/slindqvist | sofialindqvist.io | Stockholm, Sweden

SUMMARY
Versatile full-stack and applied AI engineer with 3.5 years of hands-on experience shipping React/TypeScript web applications, Python AI workflows, and containerized AWS services.

EXPERIENCE

Full-Stack & AI Engineer — Nordik Flow Technologies
Apr 2023 - Present
- Built React, TypeScript, and Next.js operator console for reviewing automated invoice extractions, adopted by 28 enterprise partner teams.
- Architected Python FastAPI and Node.js REST APIs backed by PostgreSQL with pgvector embeddings, powering semantic RAG search over 90,000 vendor contracts.
- Implemented LangChain extraction chains and n8n workflow automation with OpenAI and Gemini LLM APIs, cutting monthly finance close time by 34% and saving 620 manual hours/month.
- Managed Docker builds and AWS ECS/S3 deployments alongside Vitest automated testing and GitHub Actions CI/CD.

Software Developer — Vatten Labs
Sep 2021 - Mar 2023
- Delivered React and TypeScript customer portal with GraphQL APIs and Redis session caching, lifting dashboard page-load speed by 41%.
- Maintained Node.js webhook processors and PostgreSQL reporting queries for 19,000 commercial energy meters.

PROJECTS
- DocCite Studio (github.com/slindqvist/doccite): Full-stack RAG citation viewer built with React, TypeScript, FastAPI, and pgvector.

TECHNICAL SKILLS
Languages & Web: TypeScript, React, Next.js, Node.js, Python, FastAPI, GraphQL
AI & Automation: LLM APIs (OpenAI, Gemini), RAG, LangChain, n8n Workflow Automation, Prompt Engineering, Vector Databases
Infrastructure: PostgreSQL, Redis, AWS, Docker, CI/CD, Vitest

EDUCATION
B.Sc. Information & Communication Technology — KTH Royal Institute of Technology (2021)`,
  },
  {
    id: 'cand-priya',
    fileName: 'Priya_Nair_FullStack_Product.pdf',
    fileType: 'sample-pdf',
    uploadedAt: '2026-12-25T16:18:00Z',
    rawText: `PRIYA NAIR
Senior Full-Stack Product Engineer
priya.nair@outlook.com | github.com/priyanair-eng | linkedin.com/in/priyanair | Austin, TX

SUMMARY
Product-minded full-stack engineer with 5 years of experience crafting responsive React and TypeScript applications and Node.js / PostgreSQL APIs for high-growth SaaS products.

EXPERIENCE

Senior Product Engineer — FrameGrid Collaborative
Feb 2022 - Present
- Led frontend and API architecture in React, TypeScript, Next.js, and Node.js for a real-time workspace handling 1,200 concurrent WebSocket sessions with sub-90ms sync latency.
- Redesigned customer onboarding funnel and self-serve billing flows backed by PostgreSQL and GraphQL, increasing trial-to-paid conversion by 29% across 65,000 signups.
- Established Jest and Cypress automated testing standards across 120+ critical user flows and configured GitHub Actions CI/CD deployments on Vercel and Render.
- Built internal webhook connectors integrating Stripe, HubSpot, and Slack REST APIs.

Full-Stack Developer — BrightPath EdTech
Oct 2020 - Jan 2022
- Built interactive assessment studio in React and TypeScript used by 85,000 students weekly, reducing frontend bundle size by 38%.
- Developed Node.js Express services and PostgreSQL schema migrations with Redis leaderboards for real-time classroom analytics.

PROJECTS
- SchemaDiff Web (github.com/priyanair-eng/schemadiff): Visual PostgreSQL migration diff tool in React and TypeScript.

TECHNICAL SKILLS
Frontend: React, TypeScript, Next.js, Tailwind CSS, WebSockets, GraphQL
Backend: Node.js, Express, PostgreSQL, Redis, REST APIs
Quality & Delivery: Automated Testing (Jest, Cypress), GitHub Actions CI/CD, Vercel, Render

EDUCATION
B.S. Computer Science — University of Texas at Austin (2020)`,
  },
  {
    id: 'cand-david',
    fileName: 'David_Okafor_Backend_AI_Systems.pdf',
    fileType: 'sample-pdf',
    uploadedAt: '2026-12-25T16:21:00Z',
    rawText: `DAVID OKAFOR
Senior Backend & AI Systems Engineer
d.okafor@fastmail.com | github.com/dokafor-sys | London, UK

SUMMARY
Backend and distributed systems engineer with 5.5 years of experience designing Python and Node.js APIs, RAG document processing pipelines, and cost-efficient AWS infrastructure.

EXPERIENCE

Lead Backend & AI Platform Engineer — LexVault Intelligence
Jul 2022 - Present
- Architected Python FastAPI and Node.js REST APIs processing 1.2M legal contracts per month with 99.4% clause extraction accuracy using OpenAI and Claude LLM APIs.
- Built custom production RAG pipeline with hybrid BM25 + Qdrant vector database retrieval and structured output verification without third-party orchestration bloat.
- Engineered Airflow and Celery workflow automation pipelines handling asynchronous OCR, embedding generation, and CRM sync across 14 enterprise tenants.
- Optimized Docker container sizing and AWS ECS + RDS cluster topologies, reducing annual AWS compute spend by $95,000 (36% savings).

Backend Software Engineer — HarborPay FinTech
Mar 2020 - Jun 2022
- Engineered high-throughput Node.js and PostgreSQL ledger APIs with Redis distributed locks processing $42M in monthly merchant settlements.
- Built automated pytest and Vitest integration suites inside GitHub Actions CI/CD pipelines, cutting deployment rollback incidents by 68%.

PROJECTS
- pg-hybrid-rank (github.com/dokafor-sys/pg-hybrid-rank): Lightweight PostgreSQL + vector reciprocal-rank-fusion library in Python.

TECHNICAL SKILLS
Backend & Languages: Python, FastAPI, Node.js, PostgreSQL, Redis, REST APIs
AI & Data: LLM APIs (OpenAI, Claude), RAG, Vector Databases (Qdrant, pgvector), Prompt Engineering, Airflow, Celery Workflow Automation
Infrastructure: AWS (ECS, RDS, S3, SQS), Docker, Terraform, CI/CD

EDUCATION
B.Eng. Software Engineering — Imperial College London (2020)`,
  },
  {
    id: 'cand-jordan',
    fileName: 'Jordan_Vance_Resume_2026.txt',
    fileType: 'sample-txt',
    uploadedAt: '2026-12-25T16:24:00Z',
    rawText: `JORDAN VANCE
Web Developer
jordan.vance94@gmail.com | Denver, CO

SUMMARY
Enthusiastic web developer looking for a dynamic full-stack or AI role. Quick learner with experience in JavaScript web apps and basic automation tools.

EXPERIENCE

Frontend Developer — PixelSpark Agency
Jan 2025 - Oct 2025
- Worked on React landing pages and marketing websites for small business clients.
- Updated UI layouts using CSS and JavaScript based on designer mockups.
- Helped maintain internal forms and Zapier email notifications.

Junior Web Developer — Apex Digital Media
Mar 2024 - Nov 2024
- Assisted senior engineers with Node.js Express routes and MongoDB collections.
- Used ChatGPT for writing copy snippets and debugging JavaScript components.
- Participated in daily standups and tracked tickets in Jira.

Web Support Contractor — Metro Commerce Co.
Jun 2023 - Jan 2024
- Fixed minor bugs on Shopify and React storefront pages.
- Updated product catalogs and tested browser responsiveness manually.

TECHNICAL SKILLS
JavaScript, React, HTML, CSS, Node.js, Express, MongoDB, Zapier, Git

EDUCATION
Full-Stack Web Bootcamp Certificate (2023)`,
  },
];
