import { api, apiBlob } from './api';
import type {
  AuthResponse,
  ChatMessage,
  ChatSession,
  DocumentItem,
  EvalCase,
  EvalPipeline,
  EvalRun,
  EvalRunDetail,
  Member,
  User,
  Workspace,
  WorkspaceRole,
} from './types';

const ws = (workspaceId: string) => `/api/workspaces/${workspaceId}`;

export const endpoints = {
  // auth
  login: (email: string, password: string) =>
    api<AuthResponse>('/api/auth/login', { method: 'POST', body: { email, password } }),
  register: (email: string, password: string, displayName: string) =>
    api<AuthResponse>('/api/auth/register', { method: 'POST', body: { email, password, displayName } }),
  me: () => api<User>('/api/auth/me'),

  // workspaces
  workspaces: () => api<Workspace[]>('/api/workspaces'),
  createWorkspace: (name: string) => api<Workspace>('/api/workspaces', { method: 'POST', body: { name } }),
  deleteWorkspace: (workspaceId: string) => api<void>(ws(workspaceId), { method: 'DELETE' }),
  members: (workspaceId: string) => api<Member[]>(`${ws(workspaceId)}/members`),
  addMember: (workspaceId: string, email: string, role: Exclude<WorkspaceRole, 'OWNER'>) =>
    api<void>(`${ws(workspaceId)}/members`, { method: 'POST', body: { email, role } }),
  removeMember: (workspaceId: string, userId: string) =>
    api<void>(`${ws(workspaceId)}/members/${userId}`, { method: 'DELETE' }),

  // documents
  documents: (workspaceId: string) => api<DocumentItem[]>(`${ws(workspaceId)}/documents`),
  uploadDocument: (workspaceId: string, file: File) => {
    const form = new FormData();
    form.append('file', file);
    return api<DocumentItem>(`${ws(workspaceId)}/documents`, { method: 'POST', form });
  },
  deleteDocument: (workspaceId: string, documentId: string) =>
    api<void>(`${ws(workspaceId)}/documents/${documentId}`, { method: 'DELETE' }),
  documentFile: (workspaceId: string, documentId: string) =>
    apiBlob(`${ws(workspaceId)}/documents/${documentId}/file`),

  // chat
  sessions: (workspaceId: string) => api<ChatSession[]>(`${ws(workspaceId)}/chat/sessions`),
  messages: (workspaceId: string, sessionId: string) =>
    api<ChatMessage[]>(`${ws(workspaceId)}/chat/sessions/${sessionId}/messages`),
  deleteSession: (workspaceId: string, sessionId: string) =>
    api<void>(`${ws(workspaceId)}/chat/sessions/${sessionId}`, { method: 'DELETE' }),
  setFeedback: (workspaceId: string, messageId: string, rating: -1 | 0 | 1) =>
    api<void>(`${ws(workspaceId)}/chat/messages/${messageId}/feedback`, { method: 'PUT', body: { rating } }),

  // evaluation
  evalCases: (workspaceId: string) => api<EvalCase[]>(`${ws(workspaceId)}/eval/cases`),
  createEvalCase: (
    workspaceId: string,
    body: { question: string; expectedAnswer?: string; expectedDocumentId?: string; expectedPage?: number },
  ) => api<EvalCase>(`${ws(workspaceId)}/eval/cases`, { method: 'POST', body }),
  caseFromMessage: (workspaceId: string, messageId: string) =>
    api<EvalCase>(`${ws(workspaceId)}/eval/cases/from-message/${messageId}`, { method: 'POST' }),
  deleteEvalCase: (workspaceId: string, caseId: string) =>
    api<void>(`${ws(workspaceId)}/eval/cases/${caseId}`, { method: 'DELETE' }),
  startEvalRun: (
    workspaceId: string,
    body: { name?: string; pipelines: EvalPipeline[]; topK: number; judge: boolean },
  ) => api<EvalRun>(`${ws(workspaceId)}/eval/runs`, { method: 'POST', body }),
  evalRuns: (workspaceId: string) => api<EvalRun[]>(`${ws(workspaceId)}/eval/runs`),
  evalRun: (workspaceId: string, runId: string) => api<EvalRunDetail>(`${ws(workspaceId)}/eval/runs/${runId}`),
};
