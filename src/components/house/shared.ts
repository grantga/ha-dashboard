import { useEntity, type EntityName } from '@hakit/core';

export type AnyEntity = {
  state: string;
  attributes: Record<string, unknown>;
  last_changed?: string;
} | null;

export function useSafeEntity(entityId: string): AnyEntity {
  return useEntity(entityId as EntityName, { returnNullIfNotFound: true }) as unknown as AnyEntity;
}

export function isAvailable(entity: AnyEntity): boolean {
  return !!entity && entity.state !== 'unavailable' && entity.state !== 'unknown';
}

export function num(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

export function formatTemp(value: unknown): string {
  const n = num(value);
  return n === null ? '--°' : `${Math.round(n)}°`;
}

export function titleCase(value: string): string {
  return value.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
}

/** Accent colors per house; tuned to read on both dark and light surfaces. */
export const HOUSE_ACCENTS = {
  seattle: { main: '#38bdf8', deep: '#2563eb' },
  suncadia: { main: '#f59e0b', deep: '#b45309' },
} as const;

export type HouseAccent = keyof typeof HOUSE_ACCENTS;
