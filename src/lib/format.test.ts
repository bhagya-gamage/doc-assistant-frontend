import { describe, expect, it } from 'vitest';
import { canEdit, describeStatus, formatBytes, isProcessing, percent } from './format';

describe('format helpers', () => {
  it('formats byte sizes', () => {
    expect(formatBytes(512)).toBe('512 B');
    expect(formatBytes(2048)).toBe('2 KB');
    expect(formatBytes(5 * 1024 * 1024)).toBe('5.0 MB');
  });

  it('formats ratios as percentages', () => {
    expect(percent(0.756)).toBe('76%');
    expect(percent(null)).toBe('n/a');
  });

  it('describes ingestion stages in plain language', () => {
    expect(describeStatus({ status: 'PARSING', progress: 5 })).toBe('Reading the PDF');
    expect(describeStatus({ status: 'EMBEDDING', progress: 62 })).toBe('Indexing passages, 62%');
    expect(describeStatus({ status: 'READY', progress: 100 })).toBe('Ready to ask');
  });

  it('knows which statuses are still processing', () => {
    expect(isProcessing('QUEUED')).toBe(true);
    expect(isProcessing('READY')).toBe(false);
    expect(isProcessing('FAILED')).toBe(false);
  });

  it('only owners and editors can edit', () => {
    expect(canEdit('OWNER')).toBe(true);
    expect(canEdit('EDITOR')).toBe(true);
    expect(canEdit('VIEWER')).toBe(false);
    expect(canEdit(undefined)).toBe(false);
  });
});
