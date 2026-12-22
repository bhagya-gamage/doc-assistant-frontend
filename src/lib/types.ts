export type WorkspaceRole = 'OWNER' | 'EDITOR' | 'VIEWER';

export interface User {
  id: string;
  email: string;
  displayName: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface Workspace {
  id: string;
  name: string;
  role: WorkspaceRole;
  createdAt: string;
}

export interface Member {
  userId: string;
  email: string;
  displayName: string;
  role: WorkspaceRole;
  joinedAt: string;
}

export type DocumentStatus = 'QUEUED' | 'PARSING' | 'CHUNKING' | 'EMBEDDING' | 'READY' | 'FAILED';

export interface DocumentItem {
  id: string;
  workspaceId: string;
  fileName: string;
  sizeBytes: number;
  pageCount: number | null;
  chunkCount: number | null;
  status: DocumentStatus;
  progress: number;
  errorMessage: string | null;
  createdAt: string;
}

export interface Source {
  index: number;
  documentId: string;
  fileName: string;
  page: number;
  snippet: string;
  passage: string;
  score: number;
  rerankScore: number | null;
}

export interface ChatSession {
  id: string;
  title: string;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  sources: Source[];
  rewrittenQuery: string | null;
  feedback: number | null;
  createdAt: string;
}

export interface EvalCase {
  id: string;
  question: string;
  expectedAnswer: string | null;
  expectedDocumentId: string | null;
  expectedPage: number | null;
  createdAt: string;
}

export type EvalPipeline = 'vector' | 'vector+rerank' | 'hybrid' | 'hybrid+rerank';

export interface EvalRun {
  id: string;
  name: string;
  pipelines: EvalPipeline[];
  topK: number;
  judge: boolean;
  status: 'RUNNING' | 'DONE' | 'FAILED';
  totalItems: number;
  completedItems: number;
  errorMessage: string | null;
  createdAt: string;
  finishedAt: string | null;
}

export interface PipelineSummary {
  pipeline: EvalPipeline;
  cases: number;
  recall: number | null;
  mrr: number | null;
  faithfulness: number | null;
  relevance: number | null;
  avgLatencyMs: number | null;
}

export interface RetrievedRef {
  documentId: string;
  fileName: string;
  page: number;
  vectorScore: number;
  rerankScore: number | null;
}

export interface EvalResult {
  caseId: string | null;
  pipeline: EvalPipeline;
  question: string;
  recall: number | null;
  mrr: number | null;
  faithfulness: number | null;
  relevance: number | null;
  latencyMs: number;
  retrieved: RetrievedRef[] | null;
  answer: string | null;
}

export interface EvalRunDetail {
  run: EvalRun;
  summary: PipelineSummary[];
  results: EvalResult[];
}
