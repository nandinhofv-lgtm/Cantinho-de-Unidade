import {
  AnoBiblicoValue,
  CbcValue,
  CriteriaScores,
  DevocaoValue,
  MAX_INDIVIDUAL_SCORE,
  MembersByUnit,
  PathfinderMember,
  PontualidadeValue,
  UniformeValue,
  UnitDefinition,
} from '../types/scoring';

export function getPontualidadePoints(val: PontualidadeValue): number {
  if (val === 'on_time') return 10;
  if (val === 'late') return 5;
  return 0;
}

export function getUniformePoints(val: UniformeValue): number {
  if (val === 'complete') return 10;
  if (val === 'incomplete') return 5;
  return 0;
}

export function getCbcPoints(val: CbcValue): number {
  if (val === 'complete') return 10;
  if (val === 'incomplete') return 5;
  return 0;
}

export function getDevocaoPoints(val: DevocaoValue): number {
  if (val === 'done') return 10;
  return 0;
}

export function getAnoBiblicoPoints(val: AnoBiblicoValue): number {
  if (val === 'on_track') return 10;
  if (val === 'behind') return 5;
  return 0;
}

export function getMemberScoreBreakdown(scores: CriteriaScores) {
  const pontualidade = getPontualidadePoints(scores.pontualidade);
  const uniforme = getUniformePoints(scores.uniforme);
  const cbc = getCbcPoints(scores.cbc);
  const devocao = getDevocaoPoints(scores.devocao);
  const anoBiblico = getAnoBiblicoPoints(scores.anoBiblico);
  const total = pontualidade + uniforme + cbc + devocao + anoBiblico;

  return {
    pontualidade,
    uniforme,
    cbc,
    devocao,
    anoBiblico,
    total,
  };
}

export function getMemberTotal(member: PathfinderMember): number {
  return getMemberScoreBreakdown(member.scores).total;
}

export interface UnitScoreSummary {
  unit: UnitDefinition;
  memberCount: number;
  totalScore: number;
  maxPossibleScore: number;
  averageScore: number;
  completionRate: number;
  categoryTotals: {
    pontualidade: number;
    uniforme: number;
    cbc: number;
    devocao: number;
    anoBiblico: number;
  };
  categoryAverages: {
    pontualidade: number;
    uniforme: number;
    cbc: number;
    devocao: number;
    anoBiblico: number;
  };
  rankedMembers: Array<{
    member: PathfinderMember;
    breakdown: ReturnType<typeof getMemberScoreBreakdown>;
  }>;
}

export function getUnitSummary(
  unit: UnitDefinition,
  members: PathfinderMember[]
): UnitScoreSummary {
  const categoryTotals = {
    pontualidade: 0,
    uniforme: 0,
    cbc: 0,
    devocao: 0,
    anoBiblico: 0,
  };

  const rankedMembers = members
    .map((member) => {
      const breakdown = getMemberScoreBreakdown(member.scores);
      categoryTotals.pontualidade += breakdown.pontualidade;
      categoryTotals.uniforme += breakdown.uniforme;
      categoryTotals.cbc += breakdown.cbc;
      categoryTotals.devocao += breakdown.devocao;
      categoryTotals.anoBiblico += breakdown.anoBiblico;
      return { member, breakdown };
    })
    .sort((a, b) => b.breakdown.total - a.breakdown.total);

  const totalScore = rankedMembers.reduce((sum, item) => sum + item.breakdown.total, 0);
  const memberCount = members.length;
  const maxPossibleScore = memberCount * MAX_INDIVIDUAL_SCORE;
  const averageScore = memberCount > 0 ? totalScore / memberCount : 0;
  const completionRate = maxPossibleScore > 0 ? (totalScore / maxPossibleScore) * 100 : 0;
  const categoryAverages = {
    pontualidade: memberCount > 0 ? categoryTotals.pontualidade / memberCount : 0,
    uniforme: memberCount > 0 ? categoryTotals.uniforme / memberCount : 0,
    cbc: memberCount > 0 ? categoryTotals.cbc / memberCount : 0,
    devocao: memberCount > 0 ? categoryTotals.devocao / memberCount : 0,
    anoBiblico: memberCount > 0 ? categoryTotals.anoBiblico / memberCount : 0,
  };

  return {
    unit,
    memberCount,
    totalScore,
    maxPossibleScore,
    averageScore,
    completionRate,
    categoryTotals,
    categoryAverages,
    rankedMembers,
  };
}

export function createEmptyMembersByUnit(): MembersByUnit {
  return {
    'aguias-do-rei': [],
    'arautos-do-rei': [],
    'filhos-do-rei': [],
    'guardias-do-rei': [],
    'mensageiras-do-rei': [],
    'servos-do-rei': [],
    direcao: [],
  };
}

export function formatDatePtBr(isoDate: string): string {
  if (!isoDate) return 'Data não informada';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}
