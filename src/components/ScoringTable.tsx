import React, { useRef, useState } from 'react';
import { CheckCheck, Plus, RotateCcw, Trash2, UserPlus } from 'lucide-react';
import {
  AnoBiblicoValue,
  CbcValue,
  CriteriaScores,
  DevocaoValue,
  MAX_INDIVIDUAL_SCORE,
  PathfinderMember,
  PontualidadeValue,
  UniformeValue,
  UnitDefinition,
} from '../types/scoring';
import { getMemberScoreBreakdown } from '../lib/scoringUtils';

interface ScoringTableProps {
  unit: UnitDefinition;
  members: PathfinderMember[];
  onAddMember: (name: string) => void;
  onUpdateName: (memberId: string, name: string) => void;
  onUpdateScore: <K extends keyof CriteriaScores>(
    memberId: string,
    criterion: K,
    value: CriteriaScores[K]
  ) => void;
  onFillMax: (memberId: string) => void;
  onResetMember: (memberId: string) => void;
  onRemoveMember: (memberId: string) => void;
}

interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  points: number;
}

const PONTUALIDADE_OPTIONS: SegmentedOption<Exclude<PontualidadeValue, null>>[] = [
  { value: 'on_time', label: 'Na hora', points: 10 },
  { value: 'late', label: 'Atrasado', points: 5 },
];

const UNIFORME_OPTIONS: SegmentedOption<Exclude<UniformeValue, null>>[] = [
  { value: 'complete', label: 'Completo', points: 10 },
  { value: 'incomplete', label: 'Incompleto', points: 5 },
  { value: 'none', label: 'Sem', points: 0 },
];

const CBC_OPTIONS: SegmentedOption<Exclude<CbcValue, null>>[] = [
  { value: 'complete', label: 'Completo', points: 10 },
  { value: 'incomplete', label: 'Incompleto', points: 5 },
];

const DEVOCAO_OPTIONS: SegmentedOption<Exclude<DevocaoValue, null>>[] = [
  { value: 'done', label: 'Realizou', points: 10 },
  { value: 'not_done', label: 'Não', points: 0 },
];

const ANO_BIBLICO_OPTIONS: SegmentedOption<Exclude<AnoBiblicoValue, null>>[] = [
  { value: 'on_track', label: 'Em dia', points: 10 },
  { value: 'behind', label: 'Em atraso', points: 5 },
];

function CriterionSelector<T extends string>({
  label,
  helper,
  options,
  currentValue,
  onSelect,
}: {
  label: string;
  helper?: string;
  options: SegmentedOption<T>[];
  currentValue: T | null;
  onSelect: (nextValue: T | null) => void;
}) {
  return (
    <div className="flex flex-col gap-1.5 min-w-0">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-xs font-semibold text-slate-700 truncate">
          {label}
        </span>
        {helper && (
          <span className="text-[11px] text-slate-400 truncate shrink-0">
            {helper}
          </span>
        )}
      </div>
      <div
        role="group"
        aria-label={label}
        className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200/70"
      >
        {options.map((option) => {
          const isActive = currentValue === option.value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={isActive}
              onClick={() => onSelect(isActive ? null : option.value)}
              className={`flex-1 min-h-[36px] sm:min-h-[34px] px-2 py-1 rounded-md text-xs font-medium transition-all duration-150 whitespace-nowrap shrink-0 flex items-center justify-center gap-1 focus-visible:outline-2 focus-visible:outline-blue-600 focus-visible:outline-offset-1 ${
                isActive
                  ? option.points === 10
                    ? 'bg-emerald-700 text-white shadow-xs font-semibold'
                    : option.points === 5
                      ? 'bg-amber-600 text-white shadow-xs font-semibold'
                      : 'bg-rose-700 text-white shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/70'
              }`}
            >
              <span>{option.label}</span>
              <span
                className={`font-mono tabular-nums text-[11px] ${
                  isActive ? 'text-white/90' : 'text-slate-400'
                }`}
              >
                {option.points}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function ScoringTable({
  unit,
  members,
  onAddMember,
  onUpdateName,
  onUpdateScore,
  onFillMax,
  onResetMember,
  onRemoveMember,
}: ScoringTableProps) {
  const [newName, setNewName] = useState('');
  const [nameError, setNameError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const isAtLimit = members.length >= unit.maxMembers;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isAtLimit) return;
    const trimmed = newName.trim();
    if (!trimmed) {
      setNameError('Digite o nome do(a) desbravador(a) antes de adicionar.');
      inputRef.current?.focus();
      return;
    }
    setNameError('');
    onAddMember(trimmed);
    setNewName('');
    inputRef.current?.focus();
  };

  return (
    <section
      id="lancamento"
      aria-labelledby="lancamento-heading"
      className="bg-white border border-slate-200 rounded-xl overflow-hidden"
    >
      {/* Header & Add Member Bar */}
      <div className="p-4 sm:p-5 border-b border-slate-200 bg-white">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h2
              id="lancamento-heading"
              className="text-lg font-bold text-slate-900 tracking-tight"
            >
              Lançamento Individual · {unit.name}
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              <span>{members.length} de {unit.maxMembers} integrantes cadastrados</span>
              <span aria-hidden="true" className="mx-1.5">·</span>
              <span>Máximo {MAX_INDIVIDUAL_SCORE} pts por integrante</span>
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full lg:w-auto"
          >
            <div className="relative flex-1 sm:w-72">
              <label htmlFor="novo-desbravador" className="sr-only">
                Nome do(a) desbravador(a)
              </label>
              <input
                ref={inputRef}
                id="novo-desbravador"
                type="text"
                value={newName}
                disabled={isAtLimit}
                maxLength={60}
                onChange={(e) => {
                  setNewName(e.target.value);
                  if (nameError) setNameError('');
                }}
                placeholder={
                  isAtLimit
                    ? `Limite de ${unit.maxMembers} integrantes atingido`
                    : 'Nome do(a) desbravador(a)...'
                }
                className="w-full h-10 px-3.5 text-sm text-slate-900 bg-slate-50 border border-slate-300 rounded-lg placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
              />
            </div>
            <button
              type="submit"
              disabled={isAtLimit}
              className="h-10 px-4 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800 active:bg-slate-950 disabled:bg-slate-200 disabled:text-slate-500 disabled:cursor-not-allowed transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-blue-600 focus-visible:outline-offset-2"
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Adicionar Desbravador(a)</span>
            </button>
          </form>
        </div>

        {nameError && (
          <p className="mt-2 text-xs font-medium text-rose-600" role="alert">
            {nameError}
          </p>
        )}
      </div>

      {/* Empty State vs Populated Rows */}
      {members.length === 0 ? (
        <div className="px-6 py-12 text-center bg-slate-50/40">
          <div className="w-11 h-11 mx-auto rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-500 mb-3">
            <UserPlus className="w-5 h-5" aria-hidden="true" />
          </div>
          <h3 className="text-base font-semibold text-slate-900">
            Nenhum(a) desbravador(a) na unidade {unit.name}
          </h3>
          <p className="text-sm text-slate-500 max-w-md mx-auto mt-1">
            Digite o nome acima e clique em Adicionar Desbravador(a) para iniciar a avaliação de pontualidade, uniforme, CBC, devoção e ano bíblico (até {unit.maxMembers} integrantes).
          </p>
          <button
            type="button"
            onClick={() => inputRef.current?.focus()}
            className="mt-4 h-10 px-4 bg-white border border-slate-300 text-slate-800 text-sm font-medium rounded-lg hover:bg-slate-50 transition-colors inline-flex items-center gap-2 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Cadastrar primeiro(a) desbravador(a)</span>
          </button>
        </div>
      ) : (
        <div className="divide-y divide-slate-200">
          {members.map((member, index) => {
            const breakdown = getMemberScoreBreakdown(member.scores);
            const hasAnyScore =
              member.scores.pontualidade !== null ||
              member.scores.uniforme !== null ||
              member.scores.cbc !== null ||
              member.scores.devocao !== null ||
              member.scores.anoBiblico !== null;

            return (
              <div
                key={member.id}
                className="p-4 sm:p-5 hover:bg-slate-50/60 transition-colors"
              >
                {/* Row Top: Index, Editable Name, Quick Actions, Total */}
                <div className="flex flex-wrap items-center justify-between gap-3 mb-3.5">
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <span className="font-mono tabular-nums text-xs font-semibold text-slate-400 w-6 shrink-0">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <label htmlFor={`member-name-${member.id}`} className="sr-only">
                      Nome do(a) desbravador(a) {index + 1}
                    </label>
                    <input
                      id={`member-name-${member.id}`}
                      type="text"
                      value={member.name}
                      maxLength={60}
                      onChange={(e) => onUpdateName(member.id, e.target.value)}
                      className="text-base font-semibold text-slate-900 bg-transparent border border-transparent hover:border-slate-200 focus:border-slate-300 focus:bg-white rounded-md px-2 py-1 -ml-2 min-w-0 w-full max-w-xs focus:outline-none transition-colors"
                    />
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onFillMax(member.id)}
                      title="Marcar pontuação máxima (50 pts)"
                      className="h-8 px-2.5 text-xs font-medium text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 rounded-md transition-colors inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                    >
                      <CheckCheck className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Nota máxima</span>
                    </button>

                    {hasAnyScore && (
                      <button
                        type="button"
                        onClick={() => onResetMember(member.id)}
                        title="Limpar marcações deste(a) desbravador(a)"
                        className="h-8 px-2 text-xs font-medium text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                      >
                        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                        <span className="hidden sm:inline">Zerar</span>
                      </button>
                    )}

                    <div className="pl-2 ml-1 border-l border-slate-200 flex items-baseline gap-1 font-mono tabular-nums">
                      <span className="text-lg font-bold text-slate-900">
                        {breakdown.total}
                      </span>
                      <span className="text-xs text-slate-400">
                        /{MAX_INDIVIDUAL_SCORE} pts
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onRemoveMember(member.id)}
                      aria-label={`Remover ${member.name}`}
                      title={`Remover ${member.name}`}
                      className="w-8 h-8 flex items-center justify-center rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors shrink-0"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* 5 Criteria Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                  <CriterionSelector
                    label="Pontualidade"
                    options={PONTUALIDADE_OPTIONS}
                    currentValue={member.scores.pontualidade}
                    onSelect={(val) =>
                      onUpdateScore(member.id, 'pontualidade', val)
                    }
                  />
                  <CriterionSelector
                    label="Uniforme"
                    options={UNIFORME_OPTIONS}
                    currentValue={member.scores.uniforme}
                    onSelect={(val) => onUpdateScore(member.id, 'uniforme', val)}
                  />
                  <CriterionSelector
                    label="CBC"
                    helper="Bíblia, caderno, caneta"
                    options={CBC_OPTIONS}
                    currentValue={member.scores.cbc}
                    onSelect={(val) => onUpdateScore(member.id, 'cbc', val)}
                  />
                  <CriterionSelector
                    label="Devoção Pessoal"
                    options={DEVOCAO_OPTIONS}
                    currentValue={member.scores.devocao}
                    onSelect={(val) => onUpdateScore(member.id, 'devocao', val)}
                  />
                  <CriterionSelector
                    label="Ano Bíblico"
                    options={ANO_BIBLICO_OPTIONS}
                    currentValue={member.scores.anoBiblico}
                    onSelect={(val) =>
                      onUpdateScore(member.id, 'anoBiblico', val)
                    }
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
