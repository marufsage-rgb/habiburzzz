import React, { useState } from 'react';
import {
  BookOpen,
  Scale,
  Plus,
  Trash2,
  RefreshCw,
  Copy,
  Check,
  Download,
  Sparkles,
  Loader2,
  Edit3,
} from 'lucide-react';
import {
  AiProviderId,
  CaseMetadata,
  ControlSystemSettings,
  CourtPetitionDraft,
  Language,
  LegalResearchEntry,
  VeritasEvidenceItem,
} from '../types/legal';
import { buildCourtPetitionDraft } from '../data/controlDefaults';

interface ResearchCourtPetitionStudioProps {
  lang: Language;
  settings: ControlSystemSettings;
  caseMetadata: CaseMetadata;
  evidenceItems: VeritasEvidenceItem[];
  researchEntries: LegalResearchEntry[];
  onAddResearch: (entry: Omit<LegalResearchEntry, 'id' | 'createdAt'>) => void;
  onDeleteResearch: (id: string) => void;
  petitionDraft: CourtPetitionDraft;
  onUpdatePetition: (next: CourtPetitionDraft) => void;
}

export const ResearchCourtPetitionStudio: React.FC<ResearchCourtPetitionStudioProps> = ({
  lang,
  settings,
  caseMetadata,
  evidenceItems,
  researchEntries,
  onAddResearch,
  onDeleteResearch,
  petitionDraft,
  onUpdatePetition,
}) => {
  const [newTitle, setNewTitle] = useState('');
  const [newRef, setNewRef] = useState('RD 53/2023');
  const [newSummary, setNewSummary] = useState('');
  const [newPrayer, setNewPrayer] = useState('');
  const [copiedPetition, setCopiedPetition] = useState(false);
  const [aiBusy, setAiBusy] = useState<'research' | 'petition' | null>(null);
  const [aiNotice, setAiNotice] = useState<string | null>(null);

  const fullPetitionText = `${petitionDraft.courtName}
رقم الدعوى: ${petitionDraft.caseNumber}
الموضوع: ${petitionDraft.subject}

${petitionDraft.factsAndChronology}

${petitionDraft.statutoryGrounds}

رابعاً — الطلبات الختامية:
${petitionDraft.prayersList.map((p, i) => `${i + 1}. ${p}`).join('\n')}

مقدمه / ${caseMetadata.workerNameAr}
الرقم المدني: ${caseMetadata.civilId} · تصريح العمل: ${caseMetadata.workPermitNo}`;

  const handleCopyPetition = () => {
    navigator.clipboard.writeText(fullPetitionText);
    setCopiedPetition(true);
    setTimeout(() => setCopiedPetition(false), 2200);
  };

  const handleDownloadPetitionHtml = () => {
    const escaped = fullPetitionText
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    const html = `<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <title>عريضة المحكمة النهائية — ${caseMetadata.sjcCaseNo}</title>
  <link href="https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Cairo:wght@400;600;700&display=swap" rel="stylesheet">
  <style>
    body { font-family: 'Cairo', sans-serif; background: #f4f1ea; color: #17202a; margin: 0; padding: 28px; }
    .sheet { max-width: 900px; margin: 0 auto; background: #fff; border: 1px solid #d8d0c1; box-shadow: 0 8px 30px rgba(0,0,0,0.08); }
    .head { background: #0c2340; color: #fff; padding: 26px 34px; border-bottom: 6px solid #c6a44b; }
    h1 { font-family: 'Amiri', serif; font-size: 26px; margin: 0; }
    .body { padding: 28px 34px; white-space: pre-wrap; line-height: 1.9; font-size: 14px; }
    .bar { max-width: 900px; margin: 0 auto 14px; display: flex; gap: 10px; }
    button { background: #0c2340; color: #fff; border: none; padding: 8px 16px; border-radius: 6px; font-family: 'Cairo', sans-serif; font-weight: 700; cursor: pointer; }
    @media print { .bar { display: none; } body { background: #fff; padding: 0; } .sheet { border: none; box-shadow: none; } }
  </style>
</head>
<body>
  <div class="bar">
    <button onclick="window.print()">طباعة العريضة A4</button>
  </div>
  <div class="sheet">
    <div class="head">
      <h1>صحيفة الدعوى والمذكرة الختامية — ${petitionDraft.courtName}</h1>
      <div>رقم الدعوى: ${petitionDraft.caseNumber} · المدعي: ${caseMetadata.workerNameAr} (${caseMetadata.civilId})</div>
    </div>
    <div class="body">${escaped}</div>
  </div>
</body>
</html>`;
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `FINAL_COURT_PETITION_${caseMetadata.civilId}_${new Date().toISOString().slice(0, 10)}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleRunAiTask = async (kind: 'research' | 'petition') => {
    setAiBusy(kind);
    setAiNotice(null);

    const enabledProviders = (Object.keys(settings.aiProviders) as AiProviderId[]).filter(
      (id) => settings.aiProviders[id].enabled
    );
    const primaryProvider: AiProviderId[] = enabledProviders.includes('gemini')
      ? ['gemini']
      : enabledProviders.length > 0
      ? [enabledProviders[0]]
      : ['gemini'];

    try {
      const evidenceContext = evidenceItems
        .map(
          (e) =>
            `${e.id} [${e.status}]: ${e.titleAr} (${e.source})${e.ocrText ? ` | OCR: ${e.ocrText}` : ''}`
        )
        .join('\n');

      const caseSummary = `Worker: ${caseMetadata.workerNameAr} (${caseMetadata.civilId}), Joining: ${caseMetadata.employmentStartDate}, Employer: ${caseMetadata.employerNameAr} (CR ${caseMetadata.commercialRegNo}), Court: ${caseMetadata.sjcCourtNameAr} Case ${caseMetadata.sjcCaseNo}, MOL Refs: ${caseMetadata.molComplaintRef} / REF2607290085, Huroob: ${caseMetadata.desertionRefApproved}.`;

      const res = await fetch('/api/ai/lab', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: kind === 'research' ? 'legal-research' : 'court-petition',
          providers: primaryProvider,
          modelOverrides: {
            gemini: settings.aiProviders.gemini.model,
            groq: settings.aiProviders.groq.model,
            deepseek: settings.aiProviders.deepseek.model,
            openai: settings.aiProviders.openai.model,
          },
          caseSummary,
          evidenceContext,
          ocrText: researchEntries.map((r) => `${r.title}: ${r.summary}`).join('\n'),
          customPrompt:
            kind === 'research'
              ? 'Synthesize a concise Oman Labour Law RD 53/2023 research brief covering Art. 12(3), 53, 61, 63-68, and 82 based on all verified and extracted evidence including MOL Worker Data Form (2015-09-08, Contract 3791415).'
              : 'Draft an authoritative, formal Arabic judicial pleading section integrating the current evidence matrix and statutory grounds for Barka Primary Court.',
          language: 'ar',
        }),
      });

      const data = (await res.json()) as {
        results: Array<{ status: string; output: string; label: string; error?: string }>;
      };
      const first = data.results[0];
      if (!first || first.status !== 'ok' || !first.output) {
        setAiNotice(first?.error || 'AI provider returned no output.');
      } else if (kind === 'research') {
        onAddResearch({
          title: `AI Legal Research Synthesis (${new Date().toLocaleDateString()})`,
          statutoryRef: 'Oman Labour Law RD 53/2023 (Art. 12(3), 53, 61, 63–68, 82)',
          summary: first.output,
          sourceProvider: first.label,
        });
        setAiNotice(`Saved AI legal research synthesis from ${first.label}.`);
      } else {
        onUpdatePetition({
          ...petitionDraft,
          statutoryGrounds: `${petitionDraft.statutoryGrounds}\n\n--- إضافة المرافعة القانونية (AI Draft) ---\n${first.output}`,
          updatedAt: new Date().toISOString(),
        });
        setAiNotice(`Appended formal Arabic court pleading draft from ${first.label}.`);
      }
    } catch (err) {
      setAiNotice(err instanceof Error ? err.message : 'Failed to execute AI synthesis.');
    } finally {
      setAiBusy(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl border border-stone-200 p-6 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#0c2340] text-[#c6a44b] flex items-center justify-center shrink-0">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-stone-900 font-arabic-calligraphy">
                {lang === 'ar'
                  ? 'البحث القانوني المعتمد وصياغة عريضة المحكمة النهائية'
                  : lang === 'bn'
                  ? 'আইনি গবেষণা ও চূড়ান্ত আদালত পিটিশন (Court Petition Builder)'
                  : 'Verified Legal Research & Final Court Petition Builder'}
              </h2>
              <p className="text-xs text-stone-600 mt-0.5">
                Combine verified Oman Labour Law (Royal Decree 53/2023) research, MOL portal scans, and your editable evidence matrix into a formal final Court Petition.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => handleRunAiTask('research')}
              disabled={aiBusy !== null}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold disabled:opacity-60"
            >
              {aiBusy === 'research' ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <BookOpen className="w-3.5 h-3.5" />
              )}
              <span>AI Legal Research</span>
            </button>
            <button
              onClick={() => handleRunAiTask('petition')}
              disabled={aiBusy !== null}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0c2340] hover:bg-[#173a66] text-white text-xs font-bold disabled:opacity-60"
            >
              {aiBusy === 'petition' ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#c6a44b]" />
              ) : (
                <Sparkles className="w-3.5 h-3.5 text-[#c6a44b]" />
              )}
              <span>AI Refine Petition</span>
            </button>
          </div>
        </div>

        {aiNotice && (
          <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-950 text-xs font-semibold">
            {aiNotice}
          </div>
        )}
      </div>

      {/* Section 1: Legal Research Repository */}
      <div className="bg-white rounded-xl border border-stone-200 p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-stone-200 pb-3">
          <h3 className="font-bold text-sm text-stone-900 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-emerald-700" />
            <span>1. Legal Research Briefs & Statutory Correlations ({researchEntries.length})</span>
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {researchEntries.map((entry) => (
            <div
              key={entry.id}
              className="p-4 rounded-xl border border-stone-200 bg-stone-50/70 space-y-2 flex flex-col justify-between"
            >
              <div className="space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <strong className="text-xs font-bold text-[#0c2340]">{entry.title}</strong>
                  <button
                    onClick={() => onDeleteResearch(entry.id)}
                    className="p-1 text-stone-400 hover:text-rose-700"
                    title="Remove Research Entry"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="text-[11px] font-mono text-emerald-800 font-semibold">
                  {entry.statutoryRef}
                </div>
                <p dir="auto" className="text-xs text-stone-700 leading-relaxed whitespace-pre-line">
                  {entry.summary}
                </p>
              </div>
              <div className="text-[10px] font-mono text-stone-500 pt-2 border-t border-stone-200">
                Source: {entry.sourceProvider || 'Manual Research'}
              </div>
            </div>
          ))}
        </div>

        {/* Add Custom Research Finding */}
        <div className="p-4 rounded-xl border border-dashed border-stone-300 bg-stone-50/40 space-y-3 text-xs">
          <strong className="block text-stone-800">Add New Research Note:</strong>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Research Topic Title..."
              className="px-3 py-2 rounded-lg border border-stone-300 bg-white"
            />
            <input
              type="text"
              value={newRef}
              onChange={(e) => setNewRef(e.target.value)}
              placeholder="Royal Decree / Article Reference..."
              className="px-3 py-2 rounded-lg border border-stone-300 bg-white font-mono"
            />
          </div>
          <textarea
            rows={2}
            value={newSummary}
            onChange={(e) => setNewSummary(e.target.value)}
            placeholder="Write legal research findings or contradiction analysis..."
            className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white"
          />
          <button
            onClick={() => {
              if (!newTitle.trim() || !newSummary.trim()) return;
              onAddResearch({
                title: newTitle.trim(),
                statutoryRef: newRef.trim() || 'RD 53/2023',
                summary: newSummary.trim(),
                sourceProvider: 'User Research Entry',
              });
              setNewTitle('');
              setNewSummary('');
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-stone-900 hover:bg-stone-800 text-white font-bold"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add to Research</span>
          </button>
        </div>
      </div>

      {/* Section 2: Final Editable Court Petition Builder */}
      <div className="bg-white rounded-xl border border-[#d8d0c1] shadow-md overflow-hidden" dir="rtl">
        <div className="bg-[#0c2340] text-white px-6 py-5 border-b-[5px] border-[#c6a44b] flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-arabic-calligraphy text-xl sm:text-2xl font-bold">
              ٢. صحيفة الدعوى النهائية والمذكرة الختامية (Editable Final Court Petition)
            </h3>
            <p className="text-xs text-stone-300 mt-0.5 font-mono">
              {petitionDraft.courtName} · Case: {petitionDraft.caseNumber}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <button
              onClick={() =>
                onUpdatePetition(buildCourtPetitionDraft(caseMetadata, evidenceItems, researchEntries))
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white font-semibold"
            >
              <RefreshCw className="w-3.5 h-3.5 text-[#c6a44b]" />
              <span>إعادة التوليد من الأدلة الحالية</span>
            </button>
            <button
              onClick={handleCopyPetition}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-bold"
            >
              {copiedPetition ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedPetition ? 'تم النسخ' : 'نسخ العريضة'}</span>
            </button>
            <button
              onClick={handleDownloadPetitionHtml}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold"
            >
              <Download className="w-3.5 h-3.5" />
              <span>تنزيل العريضة HTML</span>
            </button>
          </div>
        </div>

        <div className="p-6 space-y-5 text-xs sm:text-sm">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-stone-700 mb-1">اسم المحكمة والدائرة</label>
              <input
                type="text"
                value={petitionDraft.courtName}
                onChange={(e) =>
                  onUpdatePetition({
                    ...petitionDraft,
                    courtName: e.target.value,
                    updatedAt: new Date().toISOString(),
                  })
                }
                className="w-full px-3 py-2 rounded-lg border border-stone-300"
              />
            </div>
            <div>
              <label className="block font-bold text-stone-700 mb-1">رقم الدعوى القضائية</label>
              <input
                type="text"
                value={petitionDraft.caseNumber}
                onChange={(e) =>
                  onUpdatePetition({
                    ...petitionDraft,
                    caseNumber: e.target.value,
                    updatedAt: new Date().toISOString(),
                  })
                }
                className="w-full px-3 py-2 rounded-lg border border-stone-300 font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-stone-700 mb-1">موضوع العريضة</label>
            <input
              type="text"
              value={petitionDraft.subject}
              onChange={(e) =>
                onUpdatePetition({
                  ...petitionDraft,
                  subject: e.target.value,
                  updatedAt: new Date().toISOString(),
                })
              }
              className="w-full px-3 py-2 rounded-lg border border-stone-300 font-bold"
            />
          </div>

          <div>
            <label className="font-bold text-stone-700 mb-1 flex items-center gap-1.5">
              <Edit3 className="w-3.5 h-3.5 text-[#0c2340]" />
              <span>الوقائع والتسلسل الزمني وحافظة الأدلة (قابل للتعديل الكامل):</span>
            </label>
            <textarea
              rows={10}
              value={petitionDraft.factsAndChronology}
              onChange={(e) =>
                onUpdatePetition({
                  ...petitionDraft,
                  factsAndChronology: e.target.value,
                  updatedAt: new Date().toISOString(),
                })
              }
              className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 leading-relaxed bg-[#faf8f3]"
            />
          </div>

          <div>
            <label className="font-bold text-stone-700 mb-1 flex items-center gap-1.5">
              <Edit3 className="w-3.5 h-3.5 text-[#0c2340]" />
              <span>الأسانيد القانونية والبحث المعتمد (المرسوم السلطاني 53/2023):</span>
            </label>
            <textarea
              rows={9}
              value={petitionDraft.statutoryGrounds}
              onChange={(e) =>
                onUpdatePetition({
                  ...petitionDraft,
                  statutoryGrounds: e.target.value,
                  updatedAt: new Date().toISOString(),
                })
              }
              className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 leading-relaxed bg-[#faf8f3]"
            />
          </div>

          {/* Editable Prayers List */}
          <div className="space-y-3 pt-2 border-t border-stone-200">
            <strong className="block text-sm text-[#0c2340]">الطلبات الختامية المرفوعة للمحكمة (إضافة / تعديل / حذف):</strong>
            <div className="space-y-2">
              {petitionDraft.prayersList.map((prayer, idx) => (
                <div key={idx} className="flex items-start gap-2">
                  <span className="font-mono font-bold text-stone-500 pt-2">{idx + 1}.</span>
                  <input
                    type="text"
                    value={prayer}
                    onChange={(e) => {
                      const next = [...petitionDraft.prayersList];
                      next[idx] = e.target.value;
                      onUpdatePetition({
                        ...petitionDraft,
                        prayersList: next,
                        updatedAt: new Date().toISOString(),
                      });
                    }}
                    className="flex-1 px-3 py-2 rounded-lg border border-stone-300"
                  />
                  <button
                    onClick={() => {
                      onUpdatePetition({
                        ...petitionDraft,
                        prayersList: petitionDraft.prayersList.filter((_, i) => i !== idx),
                        updatedAt: new Date().toISOString(),
                      });
                    }}
                    className="p-2 text-stone-400 hover:text-rose-700"
                    title="حذف الطلب"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <input
                type="text"
                value={newPrayer}
                onChange={(e) => setNewPrayer(e.target.value)}
                placeholder="أضف طلباً ختامياً جديداً للمحكمة..."
                className="flex-1 px-3 py-2 rounded-lg border border-stone-300"
              />
              <button
                onClick={() => {
                  if (!newPrayer.trim()) return;
                  onUpdatePetition({
                    ...petitionDraft,
                    prayersList: [...petitionDraft.prayersList, newPrayer.trim()],
                    updatedAt: new Date().toISOString(),
                  });
                  setNewPrayer('');
                }}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg bg-[#0c2340] text-white font-bold text-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>إضافة طلب</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
