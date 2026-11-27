import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  AnoBiblicoValue,
  CbcValue,
  DevocaoValue,
  MAX_INDIVIDUAL_SCORE,
  MeetingMeta,
  PathfinderMember,
  PontualidadeValue,
  UniformeValue,
  UnitDefinition,
} from '../types/scoring';
import { formatDatePtBr, getUnitSummary } from './scoringUtils';

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function pdfPontualidade(val: PontualidadeValue): string {
  if (val === 'on_time') return 'Na hora (10)';
  if (val === 'late') return 'Atrasado (5)';
  return '—';
}

function pdfUniforme(val: UniformeValue): string {
  if (val === 'complete') return 'Completo (10)';
  if (val === 'incomplete') return 'Incompleto (5)';
  if (val === 'none') return 'Sem unif. (0)';
  return '—';
}

function pdfCbc(val: CbcValue): string {
  if (val === 'complete') return 'Completo (10)';
  if (val === 'incomplete') return 'Incompleto (5)';
  return '—';
}

function pdfDevocao(val: DevocaoValue): string {
  if (val === 'done') return 'Realizou (10)';
  if (val === 'not_done') return 'Não real. (0)';
  return '—';
}

function pdfAnoBiblico(val: AnoBiblicoValue): string {
  if (val === 'on_track') return 'Em dia (10)';
  if (val === 'behind') return 'Em atraso (5)';
  return '—';
}

async function loadEmblemDataUrl(url: string): Promise<string | null> {
  try {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('Image load failed'));
      img.src = url;
    });
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth || 200;
    canvas.height = img.naturalHeight || 200;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(img, 0, 0);
    return canvas.toDataURL('image/png');
  } catch {
    return null;
  }
}

export async function exportUnitReportPdf(
  unit: UnitDefinition,
  members: PathfinderMember[],
  meta: MeetingMeta
): Promise<void> {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;
  const summary = getUnitSummary(unit, members);
  const formattedDate = formatDatePtBr(meta.date);

  // Top unit color bar
  if (unit.tertiaryColor) {
    const segW = pageWidth / 3;
    doc.setFillColor(...hexToRgb(unit.primaryColor));
    doc.rect(0, 0, segW, 3.5, 'F');
    doc.setFillColor(...hexToRgb(unit.secondaryColor));
    doc.rect(segW, 0, segW, 3.5, 'F');
    doc.setFillColor(...hexToRgb(unit.tertiaryColor));
    doc.rect(segW * 2, 0, segW, 3.5, 'F');
  } else {
    const segW = pageWidth / 2;
    doc.setFillColor(...hexToRgb(unit.primaryColor));
    doc.rect(0, 0, segW, 3.5, 'F');
    doc.setFillColor(...hexToRgb(unit.secondaryColor));
    doc.rect(segW, 0, segW, 3.5, 'F');
  }
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.2);
  doc.line(0, 3.5, pageWidth, 3.5);

  const emblemDataUrl = unit.emblemUrl
    ? await loadEmblemDataUrl(unit.emblemUrl)
    : null;
  const textStartX = emblemDataUrl ? margin + 17 : margin;

  if (emblemDataUrl) {
    doc.addImage(emblemDataUrl, 'PNG', margin, 7.5, 14, 14);
  }

  // Title & Metadata
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.setTextColor(15, 23, 42);
  doc.text(`Relatório do Cantinho de Unidade · ${unit.name}`, textStartX, 14);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105);
  const metaParts = [
    `Cores: ${unit.colorsLabel}`,
    `Data da Reunião: ${formattedDate}`,
    ...(meta.counselor.trim()
      ? [`Conselheiro(a): ${meta.counselor.trim()}`]
      : []),
  ];
  doc.text(metaParts.join('   |   '), textStartX, 20);

  // KPI Summary Box (4 equal cells)
  const boxY = 26;
  const boxH = 16;
  const cellW = contentWidth / 4;

  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.3);
  doc.roundedRect(margin, boxY, contentWidth, boxH, 2, 2, 'FD');

  const kpis = [
    {
      label: 'PONTUAÇÃO (MÉDIA)',
      value: `${summary.averageScore.toFixed(1)} / ${MAX_INDIVIDUAL_SCORE} pts`,
    },
    {
      label: 'SOMA BRUTA',
      value: `${summary.totalScore} / ${summary.maxPossibleScore} pts`,
    },
    {
      label: 'DESBRAVADORES',
      value: `${summary.memberCount} / ${unit.maxMembers}`,
    },
    {
      label: 'APROVEITAMENTO',
      value: `${summary.completionRate.toFixed(0)}%`,
    },
  ];

  kpis.forEach((kpi, idx) => {
    const x = margin + cellW * idx;
    if (idx > 0) {
      doc.line(x, boxY, x, boxY + boxH);
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(100, 116, 139);
    doc.text(kpi.label, x + 3.5, boxY + 5.5);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text(kpi.value, x + 3.5, boxY + 12.2);
  });

  // Main Scoring Table
  const tableBody =
    members.length > 0
      ? summary.rankedMembers.map(({ member, breakdown }, index) => [
          String(index + 1).padStart(2, '0'),
          member.name,
          pdfPontualidade(member.scores.pontualidade),
          pdfUniforme(member.scores.uniforme),
          pdfCbc(member.scores.cbc),
          pdfDevocao(member.scores.devocao),
          pdfAnoBiblico(member.scores.anoBiblico),
          `${breakdown.total}/${MAX_INDIVIDUAL_SCORE}`,
        ])
      : Array.from({ length: unit.maxMembers }, (_, idx) => [
          String(idx + 1).padStart(2, '0'),
          '',
          '',
          '',
          '',
          '',
          '',
          `___/${MAX_INDIVIDUAL_SCORE}`,
        ]);

  const footRow =
    members.length > 0
      ? [
          [
            '',
            'MÉDIA DA UNIDADE',
            `${summary.categoryAverages.pontualidade.toFixed(1)}/10`,
            `${summary.categoryAverages.uniforme.toFixed(1)}/10`,
            `${summary.categoryAverages.cbc.toFixed(1)}/10`,
            `${summary.categoryAverages.devocao.toFixed(1)}/10`,
            `${summary.categoryAverages.anoBiblico.toFixed(1)}/10`,
            `${summary.averageScore.toFixed(1)}/${MAX_INDIVIDUAL_SCORE}`,
          ],
        ]
      : undefined;

  autoTable(doc, {
    startY: boxY + boxH + 6,
    margin: { left: margin, right: margin },
    head: [
      [
        '#',
        'Desbravador(a)',
        'Pontualidade',
        'Uniforme',
        'CBC',
        'Devoção',
        'Ano Bíblico',
        'Total',
      ],
    ],
    body: tableBody,
    foot: footRow,
    theme: 'grid',
    styles: {
      font: 'helvetica',
      fontSize: 8.5,
      cellPadding: { top: 3, right: 2.5, bottom: 3, left: 2.5 },
      textColor: [30, 41, 59],
      lineColor: [203, 213, 225],
      lineWidth: 0.25,
      valign: 'middle',
    },
    headStyles: {
      fillColor: [15, 23, 42],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8.5,
    },
    footStyles: {
      fillColor: [241, 245, 249],
      textColor: [15, 23, 42],
      fontStyle: 'bold',
      fontSize: 8.5,
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    columnStyles: {
      0: { cellWidth: 9, halign: 'center', fontStyle: 'bold' },
      1: { cellWidth: 38, fontStyle: 'bold' },
      2: { cellWidth: 23 },
      3: { cellWidth: 25 },
      4: { cellWidth: 23 },
      5: { cellWidth: 22 },
      6: { cellWidth: 23 },
      7: { cellWidth: 19, halign: 'right', fontStyle: 'bold' },
    },
  });

  // Criteria Legend & Print Signature Footer
  const finalY =
    (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable
      ?.finalY ?? 180;

  const legendY = Math.min(finalY + 8, pageHeight - 36);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);
  doc.text('Critérios de Pontuação:', margin, legendY);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  doc.setTextColor(100, 116, 139);
  doc.text(
    'Pontualidade: Na hora (10) / Atrasado (5)  ·  Uniforme: Completo (10) / Incompleto (5) / Sem uniforme (0)  ·  CBC (Bíblia, Caderno e Caneta): Completo (10) / Incompleto (5)',
    margin,
    legendY + 4.5,
    { maxWidth: contentWidth }
  );
  doc.text(
    'Devoção Pessoal: Realizou (10) / Não realizou (0)  ·  Ano Bíblico: Em dia (10) / Em atraso (5)',
    margin,
    legendY + 9,
    { maxWidth: contentWidth }
  );

  // Signature line near bottom for physical printing
  const sigY = Math.max(legendY + 22, pageHeight - 20);
  if (sigY < pageHeight - 8) {
    doc.setDrawColor(148, 163, 184);
    doc.setLineWidth(0.3);
    doc.line(margin, sigY, margin + 78, sigY);
    doc.line(pageWidth - margin - 55, sigY, pageWidth - margin, sigY);

    doc.setFontSize(8);
    doc.setTextColor(71, 85, 105);
    doc.text(
      meta.counselor.trim()
        ? `Conselheiro(a): ${meta.counselor.trim()}`
        : 'Assinatura do(a) Conselheiro(a)',
      margin,
      sigY + 4.5
    );
    doc.text(`Data: ${formattedDate}`, pageWidth - margin - 55, sigY + 4.5);
  }

  const safeDate = meta.date || 'sem-data';
  doc.save(`cantinho-unidade-${unit.id}-${safeDate}.pdf`);
}
