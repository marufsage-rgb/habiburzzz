import React from 'react';
import {
  AlertTriangle,
  Scale,
  ArrowRightLeft,
  ShieldCheck,
  Building2,
  User,
  FileWarning,
} from 'lucide-react';
import { CaseMetadata, Language } from '../types/legal';

interface BarkaCivilReferenceViewProps {
  lang: Language;
  caseMetadata: CaseMetadata;
  onUpdateCaseMetadata: (next: CaseMetadata) => void;
  onNavigateAlSeebDossier: () => void;
}

export const BarkaCivilReferenceView: React.FC<BarkaCivilReferenceViewProps> = ({
  lang,
  caseMetadata,
  onUpdateCaseMetadata,
  onNavigateAlSeebDossier,
}) => {
  const barkaNo = caseMetadata.barkaCivilRefNo || '1005/1215/2026';
  const barkaClaimant =
    caseMetadata.barkaCivilClaimant || 'بشار الراشدي (Bashar Al Rashidi — Driver)';

  return (
    <div className="space-y-6">
      {/* Strict Separation Warning Banner */}
      <div className="bg-amber-50 border-2 border-amber-500 rounded-2xl p-6 shadow-sm space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-600 text-white flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h2 className="text-lg sm:text-xl font-bold text-amber-950 font-arabic-calligraphy">
                {lang === 'bn'
                  ? 'পৃথক বারকা সিভিল রেফারেন্স ডকেট (মামলা নং: 1005/1215/2026) — সম্পূর্ণ আলাদা'
                  : lang === 'ar'
                  ? 'ملف مرجعي منفصل — المحكمة الابتدائية ببركاء (الدائرة فردي مدني 1005/1215/2026)'
                  : 'Separate Reference Civil Docket — Barka Primary Court (1005/1215/2026)'}
              </h2>
              <p className="text-xs text-amber-900 leading-relaxed">
                {lang === 'bn'
                  ? 'সতর্কতা: বারকা প্রাথমিক আদালতের সিভিল মামলা 1005/1215/2026 (ড্রাইভার বশার আল রাশিদি) কখনোই মারুফের আল সিব প্রাথমিক আদালতের মূল শ্রম মামলার (2533/1401/2026) সাথে একত্রিত করা যাবে না। আদালত বিভ্রান্তি এড়াতে এই ডকেটটি সম্পূর্ণ পৃথক রাখা হয়েছে।'
                  : lang === 'ar'
                  ? 'تنبيه قضائي صارم: هذه الدعوى المدنية بمحكمة بركاء (1005/1215/2026 — بشار الراشدي) ملف مرجعي منفصل تماماً ولا يجوز دمجه مع الدعوى العمالية الأصلية للعامل حبيب الرحمن أمام المحكمة الابتدائية بالسيب (2533/1401/2026).'
                  : 'STRICT ISOLATION RULE: Barka Primary Court Single Civil docket 1005/1215/2026 (Driver Bashar Al Rashidi) must NEVER be merged with Worker Habibur Rahman (Maruf) Al Seeb Primary Court Individual Labour Case 2533/1401/2026.'}
              </p>
            </div>
          </div>

          <button
            onClick={onNavigateAlSeebDossier}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0c2340] hover:bg-[#173a66] text-white text-xs font-bold shadow-sm"
          >
            <ArrowRightLeft className="w-4 h-4 text-[#c6a44b]" />
            <span>
              {lang === 'bn'
                ? 'মূল আল সিব শ্রম মামলায় (2533/1401/2026) ফিরুন'
                : 'Go to Al Seeb Labour Case (2533/1401/2026)'}
            </span>
          </button>
        </div>
      </div>

      {/* Side-by-Side Docket Boundary Verification */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Card A: Isolated Barka Civil Reference */}
        <div className="bg-white rounded-2xl border-2 border-amber-300 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-amber-200 pb-3">
            <div className="flex items-center gap-2 text-amber-900 font-bold text-base">
              <FileWarning className="w-5 h-5 text-amber-600" />
              <span>
                {lang === 'bn'
                  ? 'রেফারেন্স সিভিল ডকেট (বারকা কোর্ট)'
                  : 'Reference Civil Docket (Barka Court)'}
              </span>
            </div>
            <span className="px-2.5 py-1 rounded bg-amber-100 text-amber-900 font-mono text-xs font-bold">
              ISOLATED · SJC CIVIL
            </span>
          </div>

          <div className="space-y-3 text-xs">
            <div className="p-3 rounded-lg bg-stone-50 border border-stone-200 flex items-center justify-between">
              <span className="text-stone-500 font-semibold">Court &amp; Circuit:</span>
              <span className="font-bold text-stone-900 font-arabic-heading">
                المحكمة الابتدائية ببركاء — فردي مدني (Single Civil / SJC)
              </span>
            </div>

            <div className="p-3 rounded-lg bg-stone-50 border border-stone-200 flex items-center justify-between">
              <span className="text-stone-500 font-semibold">Barka Civil Case No.:</span>
              <span className="font-mono font-bold text-amber-800 text-sm">{barkaNo}</span>
            </div>

            <div className="p-3 rounded-lg bg-stone-50 border border-stone-200 flex items-center justify-between">
              <span className="text-stone-500 font-semibold flex items-center gap-1">
                <User className="w-3.5 h-3.5" /> Claimant:
              </span>
              <span className="font-bold text-stone-900">{barkaClaimant}</span>
            </div>

            <div className="p-3 rounded-lg bg-stone-50 border border-stone-200 flex items-center justify-between">
              <span className="text-stone-500 font-semibold flex items-center gap-1">
                <Building2 className="w-3.5 h-3.5" /> Reference Context:
              </span>
              <span className="font-semibold text-stone-800">
                External Civil Driver Dispute — Non-Worker Filing
              </span>
            </div>
          </div>

          {/* Editable Barka Reference Fields */}
          <div className="pt-3 border-t border-stone-200 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-semibold text-stone-700 mb-1">
                Barka Civil Ref No.
              </label>
              <input
                type="text"
                value={barkaNo}
                onChange={(e) =>
                  onUpdateCaseMetadata({ ...caseMetadata, barkaCivilRefNo: e.target.value })
                }
                className="w-full px-3 py-2 rounded-lg border border-stone-300 font-mono"
              />
            </div>
            <div>
              <label className="block font-semibold text-stone-700 mb-1">
                Barka Civil Claimant
              </label>
              <input
                type="text"
                value={barkaClaimant}
                onChange={(e) =>
                  onUpdateCaseMetadata({ ...caseMetadata, barkaCivilClaimant: e.target.value })
                }
                className="w-full px-3 py-2 rounded-lg border border-stone-300"
              />
            </div>
          </div>
        </div>

        {/* Card B: Primary Al Seeb Labour Court Docket (Boundary Guard) */}
        <div className="bg-white rounded-2xl border-2 border-emerald-600/40 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-emerald-200 pb-3">
            <div className="flex items-center gap-2 text-emerald-950 font-bold text-base">
              <Scale className="w-5 h-5 text-emerald-700" />
              <span>
                {lang === 'bn'
                  ? 'মূল শ্রম আদালত ডকেট (আল সিব কোর্ট)'
                  : 'Primary Labour Docket (Al Seeb Court)'}
              </span>
            </div>
            <span className="px-2.5 py-1 rounded bg-emerald-100 text-emerald-900 font-mono text-xs font-bold">
              PRIMARY · LABOUR
            </span>
          </div>

          <div className="space-y-3 text-xs">
            <div className="p-3 rounded-lg bg-emerald-50/40 border border-emerald-200 flex items-center justify-between">
              <span className="text-stone-600 font-semibold">Primary Court:</span>
              <span className="font-bold text-stone-900">{caseMetadata.sjcCourtNameAr}</span>
            </div>

            <div className="p-3 rounded-lg bg-emerald-50/40 border border-emerald-200 flex items-center justify-between">
              <span className="text-stone-600 font-semibold">Al Seeb Case No.:</span>
              <span className="font-mono font-bold text-emerald-800 text-sm">
                {caseMetadata.sjcCaseNo}
              </span>
            </div>

            <div className="p-3 rounded-lg bg-emerald-50/40 border border-emerald-200 flex items-center justify-between">
              <span className="text-stone-600 font-semibold">Prior Court Refs:</span>
              <span className="font-mono font-semibold text-stone-800">
                {caseMetadata.seebCaseNo || '2026/1404/954 · CTR-2601-3344'}
              </span>
            </div>

            <div className="p-3 rounded-lg bg-emerald-50/40 border border-emerald-200 flex items-center justify-between">
              <span className="text-stone-600 font-semibold">Worker / Claimant:</span>
              <span className="font-bold text-stone-900">
                {caseMetadata.workerNameEn} · Civil ID {caseMetadata.civilId}
              </span>
            </div>

            <div className="p-3 rounded-lg bg-emerald-50/40 border border-emerald-200 flex items-center justify-between">
              <span className="text-stone-600 font-semibold">MOL &amp; Huroob Refs:</span>
              <span className="font-mono font-semibold text-stone-800">
                {caseMetadata.molComplaintRef} · REF2607290085 · {caseMetadata.desertionRefApproved}
              </span>
            </div>
          </div>

          <div className="p-3 rounded-lg bg-stone-900 text-stone-200 text-[11px] flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              All Court Petitions, MOL Memorandums, and Veritas Evidence Exhibits automatically target{' '}
              <strong className="text-white font-mono">{caseMetadata.sjcCaseNo}</strong> (Al Seeb)
              and exclude Barka Civil <strong className="text-amber-300 font-mono">{barkaNo}</strong>.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
