import type { DocumentItem, WorkspaceRole } from './types';

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(iso));
}

export function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat(undefined, {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso));
}

export function percent(value: number | null): string {
  return value === null ? 'n/a' : `${Math.round(value * 100)}%`;
}

export function describeStatus(doc: Pick<DocumentItem, 'status' | 'progress'>): string {
  switch (doc.status) {
    case 'QUEUED':
      return 'Waiting in the queue';
    case 'PARSING':
      return 'Reading the PDF';
    case 'CHUNKING':
      return 'Splitting into passages';
    case 'EMBEDDING':
      return `Indexing passages, ${doc.progress}%`;
    case 'READY':
      return 'Ready to ask';
    case 'FAILED':
      return 'Could not be processed';
  }
}

export function isProcessing(status: DocumentItem['status']): boolean {
  return status !== 'READY' && status !== 'FAILED';
}

export function canEdit(role: WorkspaceRole | undefined): boolean {
  return role === 'OWNER' || role === 'EDITOR';
}

export const roleLabel: Record<WorkspaceRole, string> = {
  OWNER: 'Owner',
  EDITOR: 'Editor',
  VIEWER: 'Viewer',
};
