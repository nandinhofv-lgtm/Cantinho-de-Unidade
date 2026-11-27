import {
  MAX_INDIVIDUAL_SCORE,
  MembersByUnit,
  UNITS,
  UnitDefinition,
  UnitId,
} from '../types/scoring';
import { getUnitSummary } from '../lib/scoringUtils';
import { UnitEmblem } from './UnitEmblem';

interface UnitOverviewProps {
  activeUnit: UnitDefinition;
  membersByUnit: MembersByUnit;
  onSelectUnit: (unitId: UnitId) => void;
}

export function UnitOverview({
  activeUnit,
  membersByUnit,
  onSelectUnit,
}: UnitOverviewProps) {
  const activeSummary = getUnitSummary(
    activeUnit,
    membersByUnit[activeUnit.id] ?? []
  );

  const allUnitSummaries = UNITS.map((unit) =>
    getUnitSummary(unit, membersByUnit[unit.id] ?? [])
  ).sort((a, b) => b.averageScore - a.averageScore || b.totalScore - a.totalScore);

  return (
    <div className="space-y-6">
      {/* Unit Summary & Individual Ranking */}
      <section
        id="resumo-unidade"
        aria-labelledby="resumo-unidade-heading"
        className="bg-white border border-slate-200 rounded-xl overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2
              id="resumo-unidade-heading"
              className="text-lg font-bold text-slate-900 tracking-tight"
            >
              Resumo da Unidade · {activeUnit.name}
            </h2>
            <p className="text-sm text-slate-500">
              Médias por critério e classificação individual dos integrantes
            </p>
          </div>
          <div className="text-sm text-slate-600 font-mono tabular-nums">
            Pontuação da unidade (média):{' '}
            <strong className="text-slate-900 font-bold">
              {activeSummary.averageScore.toFixed(1)}
            </strong>{' '}
            / {MAX_INDIVIDUAL_SCORE} pts
          </div>
        </div>

        {/* Category Breakdown Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 border-b border-slate-200 bg-slate-50/60">
          {[
            { label: 'Pontualidade (Média)', val: activeSummary.categoryAverages.pontualidade },
            { label: 'Uniforme (Média)', val: activeSummary.categoryAverages.uniforme },
            { label: 'CBC (Média)', val: activeSummary.categoryAverages.cbc },
            { label: 'Devoção Pessoal (Média)', val: activeSummary.categoryAverages.devocao },
            { label: 'Ano Bíblico (Média)', val: activeSummary.categoryAverages.anoBiblico },
          ].map((cat) => (
            <div key={cat.label} className="px-4 py-3">
              <div className="text-xs text-slate-500 font-medium truncate">
                {cat.label}
              </div>
              <div className="mt-1 flex items-baseline gap-1 font-mono tabular-nums">
                <span className="text-base font-bold text-slate-900">
                  {cat.val.toFixed(1)}
                </span>
                <span className="text-xs text-slate-400">
                  /10 pts
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Individual Ranking Table */}
        {activeSummary.rankedMembers.length === 0 ? (
          <div className="px-5 py-8 text-sm text-slate-500 text-center">
            Adicione desbravadores na unidade {activeUnit.name} para visualizar o ranking individual.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500 bg-slate-50/40">
                  <th className="py-2.5 px-4 w-14">Pos.</th>
                  <th className="py-2.5 px-4">Desbravador(a)</th>
                  <th className="py-2.5 px-3 text-right">Pontual.</th>
                  <th className="py-2.5 px-3 text-right">Uniforme</th>
                  <th className="py-2.5 px-3 text-right">CBC</th>
                  <th className="py-2.5 px-3 text-right">Devoção</th>
                  <th className="py-2.5 px-3 text-right">Ano Bíbl.</th>
                  <th className="py-2.5 px-4 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {activeSummary.rankedMembers.map(({ member, breakdown }, idx) => (
                  <tr
                    key={member.id}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="py-2.5 px-4 font-mono tabular-nums text-xs font-semibold text-slate-500">
                      {idx + 1}º
                    </td>
                    <td className="py-2.5 px-4 font-medium text-slate-900">
                      {member.name}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-600">
                      {member.scores.pontualidade === null
                        ? '—'
                        : breakdown.pontualidade}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-600">
                      {member.scores.uniforme === null ? '—' : breakdown.uniforme}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-600">
                      {member.scores.cbc === null ? '—' : breakdown.cbc}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-600">
                      {member.scores.devocao === null ? '—' : breakdown.devocao}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-600">
                      {member.scores.anoBiblico === null
                        ? '—'
                        : breakdown.anoBiblico}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums font-bold text-slate-900">
                      {breakdown.total}
                      <span className="text-xs font-normal text-slate-400">
                        /{MAX_INDIVIDUAL_SCORE}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* All 6 Units Comparison Scoreboard */}
      <section
        id="comparativo"
        aria-labelledby="comparativo-heading"
        className="bg-white border border-slate-200 rounded-xl overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-slate-200">
          <h2
            id="comparativo-heading"
            className="text-lg font-bold text-slate-900 tracking-tight"
          >
            Placar Geral por Unidade
          </h2>
          <p className="text-sm text-slate-500">
            Comparativo por média entre todas as {UNITS.length} unidades do clube
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500 bg-slate-50/40">
                <th className="py-2.5 px-4 w-14">Pos.</th>
                <th className="py-2.5 px-4">Unidade</th>
                <th className="py-2.5 px-4 text-right">Integrantes</th>
                <th className="py-2.5 px-4 text-right">Soma Bruta</th>
                <th className="py-2.5 px-4 text-right">Aproveit.</th>
                <th className="py-2.5 px-4 text-right">Pontuação (Média)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {allUnitSummaries.map((summary, idx) => {
                const isSelected = summary.unit.id === activeUnit.id;
                return (
                  <tr
                    key={summary.unit.id}
                    onClick={() => onSelectUnit(summary.unit.id)}
                    className={`cursor-pointer transition-colors ${
                      isSelected ? 'bg-slate-100/80' : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="py-3 px-4 font-mono tabular-nums text-xs font-semibold text-slate-500">
                      {idx + 1}º
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <UnitEmblem unit={summary.unit} size="sm" />
                        <div className="min-w-0">
                          <div className="font-semibold text-slate-900">
                            {summary.unit.name}
                          </div>
                          <div className="text-xs text-slate-500">
                            {summary.unit.colorsLabel}
                            {isSelected && (
                              <>
                                <span aria-hidden="true"> · </span>
                                <span className="text-slate-700 font-medium">
                                  Selecionada
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                      {summary.memberCount}/{summary.unit.maxMembers}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-600">
                      {summary.totalScore} pts
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-600">
                      {summary.completionRate.toFixed(0)}%
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-bold text-slate-900">
                      {summary.averageScore.toFixed(1)}
                      <span className="text-xs font-normal text-slate-400">
                        /{MAX_INDIVIDUAL_SCORE} pts
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
