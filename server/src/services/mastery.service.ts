import { prisma } from '../config/prisma.js';

export interface TimeRange {
  startSecond: number;
  endSecond: number;
}

/**
 * Merges overlapping or adjacent video watch intervals and returns
 * the unique covered seconds and percentage relative to lesson duration.
 */
export function mergeWatchRanges(ranges: TimeRange[]): TimeRange[] {
  const valid = ranges
    .filter((r) => Number.isFinite(r.startSecond) && Number.isFinite(r.endSecond) && r.endSecond > r.startSecond)
    .map((r) => ({ startSecond: Math.max(0, Math.floor(r.startSecond)), endSecond: Math.floor(r.endSecond) }))
    .sort((a, b) => a.startSecond - b.startSecond);

  if (valid.length === 0) return [];

  const merged: TimeRange[] = [valid[0]];
  for (let i = 1; i < valid.length; i++) {
    const prev = merged[merged.length - 1];
    const curr = valid[i];
    if (curr.startSecond <= prev.endSecond + 1) {
      prev.endSecond = Math.max(prev.endSecond, curr.endSecond);
    } else {
      merged.push(curr);
    }
  }
  return merged;
}

export function computeVideoCoveragePct(ranges: TimeRange[], durationSeconds: number): number {
  if (!durationSeconds || durationSeconds <= 0) return 0;
  const merged = mergeWatchRanges(ranges);
  const coveredSeconds = merged.reduce((sum, r) => sum + (r.endSecond - r.startSecond), 0);
  return Math.min(100, Math.round((coveredSeconds / durationSeconds) * 100));
}

/**
 * Computes concept mastery strictly from assessment performance (never from video watch time).
 */
export function deriveMasteryStatus(scorePct: number): 'NEEDS_REVIEW' | 'DEVELOPING' | 'MASTERED' {
  if (scorePct >= 80) return 'MASTERED';
  if (scorePct >= 55) return 'DEVELOPING';
  return 'NEEDS_REVIEW';
}

export async function recordConceptAssessment(userId: string, conceptId: string, scorePct: number) {
  const existing = await prisma.masteryRecord.findUnique({
    where: { userId_conceptId: { userId, conceptId } },
  });

  const attemptsCount = (existing?.attemptsCount ?? 0) + 1;
  // Weighted moving average giving recent performance 60% weight
  const blendedScore = existing
    ? Math.round(existing.masteryScore * 0.4 + scorePct * 0.6)
    : Math.round(scorePct);
  const status = deriveMasteryStatus(blendedScore);

  return prisma.masteryRecord.upsert({
    where: { userId_conceptId: { userId, conceptId } },
    create: {
      userId,
      conceptId,
      masteryScore: blendedScore,
      status,
      attemptsCount,
      lastAssessedAt: new Date(),
    },
    update: {
      masteryScore: blendedScore,
      status,
      attemptsCount,
      lastAssessedAt: new Date(),
    },
  });
}
