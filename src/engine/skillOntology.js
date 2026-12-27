/**
 * Canonical technical skill ontology with synonym expansion and JD extraction.
 * Supports safe punctuation-aware matching for tokens like C++, C#, .NET, Node.js, CI/CD.
 */

export const SKILL_SYNONYMS = {
  React: ['react', 'react.js', 'reactjs', 'react 18', 'react 19'],
  TypeScript: ['typescript', 'ts', 'tsx'],
  JavaScript: ['javascript', 'es6', 'es2022', 'ecmascript'],
  'Node.js': ['node.js', 'nodejs', 'node js', 'express.js', 'express', 'nestjs', 'fastify'],
  'Next.js': ['next.js', 'nextjs', 'app router'],
  PostgreSQL: ['postgresql', 'postgres', 'psql', 'pgvector', 'pl/pgsql'],
  MongoDB: ['mongodb', 'mongo', 'mongoose'],
  Redis: ['redis', 'elasticache', 'upstash'],
  AWS: ['aws', 'amazon web services', 'ecs', 'ec2', 'aws lambda', 'rds', 's3', 'cloudfront', 'eks', 'dynamodb'],
  GCP: ['gcp', 'google cloud', 'cloud run', 'bigquery', 'gke'],
  Azure: ['azure', 'microsoft azure', 'aks'],
  Docker: ['docker', 'dockerfile', 'docker-compose', 'containerization', 'containers'],
  Kubernetes: ['kubernetes', 'k8s', 'helm', 'eks', 'gke'],
  GraphQL: ['graphql', 'apollo', 'urql', 'hasura'],
  'REST APIs': ['rest api', 'rest apis', 'restful', 'openapi', 'swagger', 'http api', 'api design', 'webhooks'],
  'CI/CD': ['ci/cd', 'cicd', 'github actions', 'gitlab ci', 'circleci', 'jenkins', 'deployment pipeline'],
  'Automated Testing': ['jest', 'vitest', 'playwright', 'cypress', 'pytest', 'unit test', 'unit testing', 'e2e testing', 'integration tests', 'automated testing'],
  Python: ['python', 'python3', 'pydantic', 'asyncio'],
  FastAPI: ['fastapi', 'fast api', 'uvicorn', 'starlette'],
  Django: ['django', 'django rest framework', 'drf'],
  'LLM APIs': ['llm', 'llm api', 'llm apis', 'openai api', 'openai', 'anthropic', 'claude api', 'gemini api', 'gpt-4', 'vertex ai', 'bedrock', 'openrouter'],
  RAG: ['rag', 'retrieval-augmented', 'retrieval augmented', 'hybrid search', 'reranking', 're-ranking', 'embeddings', 'semantic search', 'chunking'],
  LangChain: ['langchain', 'langgraph', 'langsmith', 'llamaindex'],
  'Workflow Automation': ['workflow automation', 'n8n', 'zapier', 'make.com', 'temporal', 'airflow', 'celery', 'agentic workflow', 'orchestration', 'automation pipeline', 'multi-agent'],
  'Vector Databases': ['vector database', 'vector databases', 'vector db', 'pinecone', 'qdrant', 'weaviate', 'pgvector', 'chromadb', 'milvus', 'faiss'],
  'Prompt Engineering': ['prompt engineering', 'eval harness', 'llm evals', 'structured outputs', 'function calling', 'tool calling', 'system prompts'],
  Tailwind: ['tailwind', 'tailwindcss', 'tailwind css'],
  SQL: ['sql', 'postgresql', 'mysql', 'sqlite', 'mssql'],
  Git: ['git', 'github', 'gitlab', 'bitbucket'],
  Go: ['golang', 'go 1.'],
  Rust: ['rust', 'cargo', 'tokio'],
  Java: ['java', 'spring boot', 'jvm'],
  'C++': ['c++', 'cpp'],
  'C#': ['c#', 'dotnet', '.net'],
  Terraform: ['terraform', 'iac', 'infrastructure as code', 'pulumi'],
  Kafka: ['kafka', 'event streaming', 'rabbitmq', 'sqs'],
  WebSockets: ['websocket', 'websockets', 'socket.io', 'sse', 'server-sent events'],
};

const ALIAS_TO_CANONICAL = new Map();
for (const [canonical, aliases] of Object.entries(SKILL_SYNONYMS)) {
  ALIAS_TO_CANONICAL.set(canonical.toLowerCase(), canonical);
  for (const alias of aliases) {
    ALIAS_TO_CANONICAL.set(alias.toLowerCase(), canonical);
  }
}

export function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Builds a boundary-aware regex that handles tech terms with symbols (+, #, ., /).
 */
export function buildSkillRegex(term) {
  const cleaned = term.trim();
  if (!cleaned) return null;
  const escaped = escapeRegex(cleaned).replace(/\s+/g, '\\s+');
  const startsWord = /^[A-Za-z0-9]/.test(cleaned);
  const endsWord = /[A-Za-z0-9]$/.test(cleaned);
  const prefix = startsWord ? '(?<![A-Za-z0-9_])' : '(?<!\\S)';
  const suffix = endsWord ? '(?![A-Za-z0-9_])' : '(?!\\S)';
  return new RegExp(`${prefix}${escaped}${suffix}`, 'i');
}

export function normalizeSkillName(raw) {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  return ALIAS_TO_CANONICAL.get(trimmed.toLowerCase()) || trimmed;
}

export function getSkillSearchTerms(skill) {
  const canonical = normalizeSkillName(skill);
  const synonymList = SKILL_SYNONYMS[canonical] || [];
  const terms = [skill.trim()];
  if (canonical.toLowerCase() !== skill.trim().toLowerCase()) {
    terms.push(canonical);
  }
  for (const syn of synonymList) {
    if (!terms.some((t) => t.toLowerCase() === syn.toLowerCase())) {
      terms.push(syn);
    }
  }
  return terms;
}

/**
 * Extracts Must-Have skills, Nice-to-Have skills, and Minimum Years of Experience
 * from any pasted Job Description text.
 */
export function extractRubricFromJD(jdText) {
  const text = String(jdText || '');
  const lines = text.split(/\r?\n/);

  let section = 'general';
  const requiredLines = [];
  const niceLines = [];
  const generalLines = [];

  for (const line of lines) {
    const lower = line.toLowerCase().trim();
    if (/^(nice[- ]to[- ]have|preferred|bonus|plus|good to have|optional)/i.test(lower)) {
      section = 'nice';
      niceLines.push(line);
      continue;
    }
    if (/^(must[- ]have|required|requirements|qualifications|core stack|what you bring|minimum qualifications)/i.test(lower)) {
      section = 'required';
      requiredLines.push(line);
      continue;
    }
    if (/^(responsibilities|about the role|overview|compensation|benefits)/i.test(lower)) {
      section = 'general';
    }
    if (section === 'required') requiredLines.push(line);
    else if (section === 'nice') niceLines.push(line);
    else generalLines.push(line);
  }

  const scanText = (chunk) => {
    const found = [];
    for (const canonical of Object.keys(SKILL_SYNONYMS)) {
      const terms = getSkillSearchTerms(canonical);
      // Avoid noisy 2-char "ts" false positive inside JD prose unless "TypeScript" or explicit token
      const safeTerms = terms.filter((t) => !(t.toLowerCase() === 'ts' && canonical === 'TypeScript'));
      const matched = safeTerms.some((term) => {
        const rx = buildSkillRegex(term);
        return rx && rx.test(chunk);
      });
      if (matched) found.push(canonical);
    }
    return found;
  };

  let mustHave = scanText(requiredLines.join('\n'));
  let niceToHave = scanText(niceLines.join('\n'));

  if (mustHave.length === 0) {
    const allFound = scanText(text);
    mustHave = allFound.slice(0, 6);
    niceToHave = allFound.slice(6, 11);
  } else {
    const generalFound = scanText(generalLines.join('\n'));
    for (const s of generalFound) {
      if (!mustHave.includes(s) && !niceToHave.includes(s) && mustHave.length < 7) {
        mustHave.push(s);
      }
    }
    niceToHave = niceToHave.filter((s) => !mustHave.includes(s));
  }

  // Extract minimum years of experience from JD
  let minYears = 3;
  const yearsMatch = text.match(/(\d{1,2})\s*(?:\+|plus|\s*[-–]\s*\d{1,2})?\s*years?\s+(?:of\s+)?(?:[a-z0-9/+-]+\s+){0,6}experience/i)
    || text.match(/minimum\s+(?:of\s+)?(\d{1,2})\s*\+?\s*years?/i);
  if (yearsMatch) {
    const parsed = parseInt(yearsMatch[1], 10);
    if (!Number.isNaN(parsed) && parsed >= 0 && parsed <= 20) {
      minYears = parsed;
    }
  }

  return {
    mustHaveSkills: mustHave.slice(0, 8),
    niceToHaveSkills: niceToHave.slice(0, 7),
    minYears,
  };
}
