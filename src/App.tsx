import { useEffect, useState } from 'react';
import { FileDown, RotateCcw } from 'lucide-react';
import {
  CriteriaScores,
  EMPTY_CRITERIA_SCORES,
  MeetingMeta,
  MembersByUnit,
  PathfinderMember,
  UNITS,
  UnitId,
} from './types/scoring';
import {
  createEmptyMembersByUnit,
  formatDatePtBr,
  getUnitSummary,
} from './lib/scoringUtils';
import { UnitEmblem } from './components/UnitEmblem';
import { ScoringTable } from './components/ScoringTable';
import { UnitOverview } from './components/UnitOverview';
import { exportUnitReportPdf } from './lib/pdfExport';

const STORAGE_MEMBERS_KEY = 'cantinho_unidade_members_v1';
const STORAGE_UNIT_KEY = 'cantinho_unidade_active_unit_v1';
const STORAGE_META_KEY = 'cantinho_unidade_meta_v1';

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function loadInitialMembers(): MembersByUnit {
  try {
    const raw = localStorage.getItem(STORAGE_MEMBERS_KEY);
    if (!raw) return createEmptyMembersByUnit();
    const parsed = JSON.parse(raw) as Partial<MembersByUnit>;
    const base = createEmptyMembersByUnit();
    for (const unit of UNITS) {
      if (Array.isArray(parsed[unit.id])) {
        base[unit.id] = parsed[unit.id]!.slice(0, unit.maxMembers);
      }
    }
    return base;
  } catch {
    return createEmptyMembersByUnit();
  }
}

function loadInitialUnitId(): UnitId {
  try {
    const raw = localStorage.getItem(STORAGE_UNIT_KEY);
    if (raw && UNITS.some((u) => u.id === raw)) {
      return raw as UnitId;
    }
  } catch {
    // ignore storage errors
  }
  return 'aguias-do-rei';
}

function loadInitialMeta(): MeetingMeta {
  try {
    const raw = localStorage.getItem(STORAGE_META_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<MeetingMeta>;
      return {
        date: parsed.date || getTodayIso(),
        counselor: parsed.counselor || '',
      };
    }
  } catch {
    // ignore storage errors
  }
  return { date: getTodayIso(), counselor: '' };
}

export default function App() {
  const [activeUnitId, setActiveUnitId] = useState<UnitId>(loadInitialUnitId);
  const [membersByUnit, setMembersByUnit] =
    useState<MembersByUnit>(loadInitialMembers);
  const [meetingMeta, setMeetingMeta] = useState<MeetingMeta>(loadInitialMeta);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_MEMBERS_KEY, JSON.stringify(membersByUnit));
    } catch {
      // ignore storage errors
    }
  }, [membersByUnit]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_UNIT_KEY, activeUnitId);
    } catch {
      // ignore storage errors
    }
  }, [activeUnitId]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_META_KEY, JSON.stringify(meetingMeta));
    } catch {
      // ignore storage errors
    }
  }, [meetingMeta]);

  const activeUnit =
    UNITS.find((u) => u.id === activeUnitId) ?? UNITS[0];
  const activeMembers = membersByUnit[activeUnit.id] ?? [];
  const activeSummary = getUnitSummary(activeUnit, activeMembers);

  const handleAddMember = (name: string) => {
    setMembersByUnit((prev) => {
      const current = prev[activeUnit.id] ?? [];
      if (current.length >= activeUnit.maxMembers) return prev;
      const newMember: PathfinderMember = {
        id: `${activeUnit.id}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name,
        unitId: activeUnit.id,
        scores: { ...EMPTY_CRITERIA_SCORES },
      };
      return {
        ...prev,
        [activeUnit.id]: [...current, newMember],
      };
    });
  };

  const handleUpdateName = (memberId: string, name: string) => {
    setMembersByUnit((prev) => ({
      ...prev,
      [activeUnit.id]: prev[activeUnit.id].map((m) =>
        m.id === memberId ? { ...m, name } : m
      ),
    }));
  };

  const handleUpdateScore = <K extends keyof CriteriaScores>(
    memberId: string,
    criterion: K,
    value: CriteriaScores[K]
  ) => {
    setMembersByUnit((prev) => ({
      ...prev,
      [activeUnit.id]: prev[activeUnit.id].map((m) =>
        m.id === memberId
          ? { ...m, scores: { ...m.scores, [criterion]: value } }
          : m
      ),
    }));
  };

  const handleFillMax = (memberId: string) => {
    setMembersByUnit((prev) => ({
      ...prev,
      [activeUnit.id]: prev[activeUnit.id].map((m) =>
        m.id === memberId
          ? {
              ...m,
              scores: {
                pontualidade: 'on_time',
                uniforme: 'complete',
                cbc: 'complete',
                devocao: 'done',
                anoBiblico: 'on_track',
              },
            }
          : m
      ),
    }));
  };

  const handleResetMember = (memberId: string) => {
    setMembersByUnit((prev) => ({
      ...prev,
      [activeUnit.id]: prev[activeUnit.id].map((m) =>
        m.id === memberId
          ? { ...m, scores: { ...EMPTY_CRITERIA_SCORES } }
          : m
      ),
    }));
  };

  const handleRemoveMember = (memberId: string) => {
    setMembersByUnit((prev) => ({
      ...prev,
      [activeUnit.id]: prev[activeUnit.id].filter((m) => m.id !== memberId),
    }));
  };

  const handleResetUnitScores = () => {
    setMembersByUnit((prev) => ({
      ...prev,
      [activeUnit.id]: prev[activeUnit.id].map((m) => ({
        ...m,
        scores: { ...EMPTY_CRITERIA_SCORES },
      })),
    }));
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 min-h-16 py-2.5 sm:py-0 sm:h-16 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 sm:gap-8">
          <a
            href="#lancamento"
            className="text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Cantinho de Unidade
          </a>

          <nav
            aria-label="Navegação principal"
            className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <a
              href="#lancamento"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Lançamento
            </a>
            <a
              href="#resumo-unidade"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Resumo Unidade
            </a>
            <a
              href="#comparativo"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Placar Geral
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => {
                void exportUnitReportPdf(activeUnit, activeMembers, meetingMeta);
              }}
              className="h-10 px-4 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800 transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-blue-600 focus-visible:outline-offset-2"
            >
              <FileDown className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Exportar Relatório</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <div className="max-w-[1380px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 flex-1">
        <div className="flex flex-col lg:flex-row items-start gap-6">
          {/* Left Sidebar: Unit Selector & Meeting Meta */}
          <aside className="w-full lg:w-[280px] shrink-0 space-y-5">
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-4 py-3.5 border-b border-slate-200">
                <h2 className="text-sm font-bold text-slate-900">
                  Selecionar Unidade
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Escolha a unidade para pontuar
                </p>
              </div>
              <div
                role="tablist"
                aria-label="Unidades do clube"
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 divide-y divide-slate-200"
              >
                {UNITS.map((unit) => {
                  const unitMembers = membersByUnit[unit.id] ?? [];
                  const summary = getUnitSummary(unit, unitMembers);
                  const isActive = unit.id === activeUnit.id;

                  return (
                    <button
                      key={unit.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveUnitId(unit.id)}
                      className={`w-full px-4 py-3 text-left flex items-center justify-between gap-3 transition-colors ${
                        isActive
                          ? 'bg-slate-100 text-slate-900'
                          : 'bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <UnitEmblem unit={unit} size="sm" />
                        <div className="min-w-0">
                          <div
                            className={`text-sm truncate ${
                              isActive ? 'font-bold text-slate-900' : 'font-semibold text-slate-800'
                            }`}
                          >
                            {unit.name}
                          </div>
                          <div className="text-xs text-slate-500 truncate">
                            {unit.colorsLabel}
                          </div>
                        </div>
                      </div>
                      <div className="text-right font-mono tabular-nums shrink-0">
                        <div className="text-xs font-bold text-slate-900">
                          {summary.averageScore.toFixed(1)} pts
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {summary.memberCount}/{unit.maxMembers}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Meeting Metadata */}
            <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3.5">
              <h2 className="text-sm font-bold text-slate-900">
                Dados da Reunião
              </h2>
              <div>
                <label
                  htmlFor="meeting-date"
                  className="block text-xs font-medium text-slate-600 mb-1"
                >
                  Data da reunião
                </label>
                <input
                  id="meeting-date"
                  type="date"
                  value={meetingMeta.date}
                  onChange={(e) =>
                    setMeetingMeta((prev) => ({
                      ...prev,
                      date: e.target.value,
                    }))
                  }
                  className="w-full h-9 px-3 text-sm text-slate-900 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:bg-white focus:border-slate-900"
                />
              </div>

              <div>
                <label
                  htmlFor="counselor-name"
                  className="block text-xs font-medium text-slate-600 mb-1"
                >
                  Conselheiro(a) (opcional)
                </label>
                <input
                  id="counselor-name"
                  type="text"
                  maxLength={50}
                  value={meetingMeta.counselor}
                  onChange={(e) =>
                    setMeetingMeta((prev) => ({
                      ...prev,
                      counselor: e.target.value,
                    }))
                  }
                  placeholder="Nome do(a) conselheiro(a)"
                  className="w-full h-9 px-3 text-sm text-slate-900 bg-slate-50 border border-slate-300 rounded-lg placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-slate-900"
                />
              </div>

              {activeMembers.length > 0 && (
                <div className="pt-2 border-t border-slate-200">
                  <button
                    type="button"
                    onClick={handleResetUnitScores}
                    className="w-full h-9 px-3 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Zerar notas de {activeUnit.name}</span>
                  </button>
                </div>
              )}
            </div>
          </aside>

          {/* Main Content Viewport */}
          <main className="flex-1 min-w-0 w-full space-y-6">
            {/* Active Unit Header & 4-Column KPI Strip */}
            <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="h-1.5 w-full flex" aria-hidden="true">
                {activeUnit.tertiaryColor ? (
                  <>
                    <div
                      className="w-1/3 h-full"
                      style={{ backgroundColor: activeUnit.primaryColor }}
                    />
                    <div
                      className="w-1/3 h-full border-l border-slate-200"
                      style={{ backgroundColor: activeUnit.secondaryColor }}
                    />
                    <div
                      className="w-1/3 h-full border-l border-slate-200"
                      style={{ backgroundColor: activeUnit.tertiaryColor }}
                    />
                  </>
                ) : (
                  <>
                    <div
                      className="w-1/2 h-full"
                      style={{ backgroundColor: activeUnit.primaryColor }}
                    />
                    <div
                      className="w-1/2 h-full border-l border-slate-200"
                      style={{ backgroundColor: activeUnit.secondaryColor }}
                    />
                  </>
                )}
              </div>

              <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4 min-w-0">
                  <UnitEmblem unit={activeUnit} size="lg" />
                  <div className="min-w-0">
                    <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight truncate">
                      Unidade {activeUnit.name}
                    </h1>
                    <p className="text-xs sm:text-sm text-slate-500 mt-0.5 truncate">
                      <span>Cores: {activeUnit.colorsLabel}</span>
                      <span aria-hidden="true" className="mx-1.5">·</span>
                      <span>Reunião: {formatDatePtBr(meetingMeta.date)}</span>
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-slate-200">
                <div className="p-4 sm:px-5">
                  <div className="text-xs font-medium text-slate-500">
                    Pontuação da Unidade (Média)
                  </div>
                  <div className="mt-1 flex items-baseline gap-1.5 font-mono tabular-nums">
                    <span className="text-2xl font-bold text-slate-900">
                      {activeSummary.averageScore.toFixed(1)}
                    </span>
                    <span className="text-xs text-slate-400">
                      / 50 pts
                    </span>
                  </div>
                </div>

                <div className="p-4 sm:px-5">
                  <div className="text-xs font-medium text-slate-500">
                    Soma Bruta
                  </div>
                  <div className="mt-1 flex items-baseline gap-1.5 font-mono tabular-nums">
                    <span className="text-2xl font-bold text-slate-900">
                      {activeSummary.totalScore}
                    </span>
                    <span className="text-xs text-slate-400">
                      / {activeSummary.maxPossibleScore} pts
                    </span>
                  </div>
                </div>

                <div className="p-4 sm:px-5">
                  <div className="text-xs font-medium text-slate-500">
                    Desbravadores
                  </div>
                  <div className="mt-1 flex items-baseline gap-1.5 font-mono tabular-nums">
                    <span className="text-2xl font-bold text-slate-900">
                      {activeSummary.memberCount}
                    </span>
                    <span className="text-xs text-slate-400">
                      / {activeUnit.maxMembers} máximo
                    </span>
                  </div>
                </div>

                <div className="p-4 sm:px-5">
                  <div className="text-xs font-medium text-slate-500">
                    Aproveitamento
                  </div>
                  <div className="mt-1 flex items-baseline gap-1.5 font-mono tabular-nums">
                    <span className="text-2xl font-bold text-slate-900">
                      {activeSummary.completionRate.toFixed(0)}%
                    </span>
                    <span className="text-xs text-slate-400">
                      nos 5 critérios
                    </span>
                  </div>
                </div>
              </div>
            </section>

            {/* Individual Member Scoring Sheet */}
            <ScoringTable
              unit={activeUnit}
              members={activeMembers}
              onAddMember={handleAddMember}
              onUpdateName={handleUpdateName}
              onUpdateScore={handleUpdateScore}
              onFillMax={handleFillMax}
              onResetMember={handleResetMember}
              onRemoveMember={handleRemoveMember}
            />

            {/* Unit Summary & 6-Unit Comparison */}
            <UnitOverview
              activeUnit={activeUnit}
              membersByUnit={membersByUnit}
              onSelectUnit={setActiveUnitId}
            />
          </main>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white mt-8">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            Cantinho de Unidade · Pontualidade, Uniforme, CBC, Devoção Pessoal e Ano Bíblico
          </span>
          <span>Relatório em PDF formatado para impressão</span>
        </div>
      </footer>
    </div>
  );
}
