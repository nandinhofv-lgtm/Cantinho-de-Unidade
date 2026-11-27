export type UnitId =
  | 'aguias-do-rei'
  | 'arautos-do-rei'
  | 'filhos-do-rei'
  | 'guardias-do-rei'
  | 'mensageiras-do-rei'
  | 'servos-do-rei'
  | 'direcao';

export interface UnitDefinition {
  id: UnitId;
  name: string;
  colorsLabel: string;
  primaryColor: string;
  secondaryColor: string;
  tertiaryColor?: string;
  emblemUrl: string;
  maxMembers: number;
  isSecondaryLight?: boolean;
  isPrimaryLight?: boolean;
}

export type PontualidadeValue = 'on_time' | 'late' | null;
export type UniformeValue = 'complete' | 'incomplete' | 'none' | null;
export type CbcValue = 'complete' | 'incomplete' | null;
export type DevocaoValue = 'done' | 'not_done' | null;
export type AnoBiblicoValue = 'on_track' | 'behind' | null;

export interface CriteriaScores {
  pontualidade: PontualidadeValue;
  uniforme: UniformeValue;
  cbc: CbcValue;
  devocao: DevocaoValue;
  anoBiblico: AnoBiblicoValue;
}

export interface PathfinderMember {
  id: string;
  name: string;
  unitId: UnitId;
  scores: CriteriaScores;
}

export type MembersByUnit = Record<UnitId, PathfinderMember[]>;

export interface MeetingMeta {
  date: string;
  counselor: string;
}

export const MAX_MEMBERS_PER_UNIT = 12;
export const MAX_INDIVIDUAL_SCORE = 50;

export const UNITS: UnitDefinition[] = [
  {
    id: 'aguias-do-rei',
    name: 'Águias do Rei',
    colorsLabel: 'Azul e Branco',
    primaryColor: '#1D4ED8',
    secondaryColor: '#FFFFFF',
    emblemUrl: '/assets/emblems/aguias-do-rei.png',
    maxMembers: 12,
    isSecondaryLight: true,
  },
  {
    id: 'arautos-do-rei',
    name: 'Arautos do Rei',
    colorsLabel: 'Preto e Dourado',
    primaryColor: '#18181B',
    secondaryColor: '#D97706',
    emblemUrl: '/assets/emblems/arautos-do-rei.png',
    maxMembers: 12,
  },
  {
    id: 'filhos-do-rei',
    name: 'Filhos do Rei',
    colorsLabel: 'Vermelho e Branco',
    primaryColor: '#DC2626',
    secondaryColor: '#FFFFFF',
    emblemUrl: '/assets/emblems/filhos-do-rei.png',
    maxMembers: 12,
    isSecondaryLight: true,
  },
  {
    id: 'guardias-do-rei',
    name: 'Guardiãs do Rei',
    colorsLabel: 'Lilás e Preto',
    primaryColor: '#A855F7',
    secondaryColor: '#18181B',
    emblemUrl: '/assets/emblems/guardias-do-rei.png',
    maxMembers: 12,
  },
  {
    id: 'mensageiras-do-rei',
    name: 'Mensageiras do Rei',
    colorsLabel: 'Roxo e Preto',
    primaryColor: '#7E22CE',
    secondaryColor: '#18181B',
    emblemUrl: '/assets/emblems/mensageiras-do-rei.png',
    maxMembers: 12,
  },
  {
    id: 'servos-do-rei',
    name: 'Servos do Rei',
    colorsLabel: 'Amarelo e Cinza',
    primaryColor: '#EAB308',
    secondaryColor: '#475569',
    emblemUrl: '/assets/emblems/servos-do-rei.png',
    maxMembers: 12,
    isPrimaryLight: true,
  },
  {
    id: 'direcao',
    name: 'Direção',
    colorsLabel: 'Verde, Branco e Amarelo',
    primaryColor: '#15803D',
    secondaryColor: '#FFFFFF',
    tertiaryColor: '#EAB308',
    emblemUrl: '/assets/emblems/direcao.png',
    maxMembers: 40,
    isSecondaryLight: true,
  },
];

export const EMPTY_CRITERIA_SCORES: CriteriaScores = {
  pontualidade: null,
  uniforme: null,
  cbc: null,
  devocao: null,
  anoBiblico: null,
};
