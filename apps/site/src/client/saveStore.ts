'use client';

/**
 * The page-level save state behind the "Saved" line (DESIGN 4.8). Forms report into it; SaveStatus reads
 * it; Continue asks it to flush. It lives in memory only: nothing is written to browser storage.
 */
import { useSyncExternalStore } from 'react';

export type SavePhase = 'idle' | 'saving' | 'saved' | 'failed' | 'recovered' | 'conflict' | 'signedOut';
export interface ScopeState {
  phase: SavePhase;
  savedAt: number | null;
  dirty: boolean;
}
export interface PageSaveState {
  phase: SavePhase;
  savedAt: number | null;
}

const scopes = new Map<string, ScopeState>();
const flushers = new Map<string, () => Promise<boolean>>();
const retriers = new Map<string, () => void>();
const listeners = new Set<() => void>();
let snapshot: PageSaveState = { phase: 'idle', savedAt: null };
const SERVER_SNAPSHOT: PageSaveState = { phase: 'idle', savedAt: null };
const RANK: SavePhase[] = ['idle', 'saved', 'recovered', 'saving', 'failed', 'conflict', 'signedOut'];

function recompute() {
  let phase: SavePhase = 'idle';
  let savedAt: number | null = null;
  for (const s of scopes.values()) {
    if (RANK.indexOf(s.phase) > RANK.indexOf(phase)) phase = s.phase;
    if (s.savedAt && (!savedAt || s.savedAt > savedAt)) savedAt = s.savedAt;
  }
  snapshot = { phase, savedAt };
  listeners.forEach((l) => l());
}

export function reportScope(scope: string, state: ScopeState): void {
  scopes.set(scope, state);
  recompute();
}

export function registerScope(scope: string, flush: () => Promise<boolean>, retry: () => void): () => void {
  flushers.set(scope, flush);
  retriers.set(scope, retry);
  return () => {
    flushers.delete(scope);
    retriers.delete(scope);
    scopes.delete(scope);
    recompute();
  };
}

export function hasUnsaved(): boolean {
  return [...scopes.values()].some((s) => s.dirty || s.phase === 'saving');
}

/** Sends everything unsaved and waits. False when something could not be saved or a conflict is open. */
export async function flushAll(): Promise<{ ok: true } | { ok: false; reason: 'unsaved' | 'conflict' | 'uploading' }> {
  if ([...scopes.entries()].some(([key, s]) => key.startsWith('doc:') && s.dirty)) return { ok: false, reason: 'uploading' };
  const results = await Promise.all([...flushers.values()].map((f) => f()));
  if ([...scopes.values()].some((s) => s.phase === 'conflict')) return { ok: false, reason: 'conflict' };
  return results.every(Boolean) ? { ok: true } : { ok: false, reason: 'unsaved' };
}

export function retryAll(): void {
  retriers.forEach((r) => r());
}

export function useSaveState(): PageSaveState {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => snapshot,
    () => SERVER_SNAPSHOT,
  );
}
