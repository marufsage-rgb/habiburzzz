import React, { useMemo, useRef, useState } from 'react';
import {
  Landmark,
  Upload,
  Plus,
  CheckCircle2,
  ShieldCheck,
  History,
  FileSpreadsheet,
  Trash2,
  AlertCircle,
  Download,
} from 'lucide-react';
import { Language } from '../types/legal';
import {
  AuditLogEntry,
  CompanyReconciliationRecord,
  EvidenceClassification7Tier,
} from '../types/vault';

interface CompanyReconciliationErpViewProps {
  lang: Language;
  records: CompanyReconciliationRecord[];
  auditLogs: AuditLogEntry[];
  onAddRecord: (rec: Omit<CompanyReconciliationRecord, 'id' | 'createdAt'>) => void;
  onImportRecords: (recs: Omit<CompanyReconciliationRecord, 'id' | 'createdAt'>[]) => void;
  onToggleHumanVerified: (id: string) => void;
  onDeleteRecord: (id: string) => void;
}

const CLASSIFICATION_LABELS: Record<EvidenceClassification7Tier, { label: string; badge: string }> = {
  VISIBLY_PRESENT: {
    label: '1. Visibly Present',
    badge: 'bg-sky-100 text-sky-900 border-sky-300',
  },
  WORKER_STATEMENT: {
    label: '2. Worker Statement',
    badge: 'bg-indigo-100 text-indigo-900 border-indigo-300',
  },
  EMPLOYER_ALLEGATION: {
    label: '3. Employer Allegation',
    badge: 'bg-rose-100 text-rose-900 border-rose-300',
  },
  THIRD_PARTY_STATEMENT: {
    label: '4. Third-Party Statement',
    badge: 'bg-purple-100 text-purple-900 border-purple-300',
  },
  AI_EXTRACTED_INFERRED: {
    label: '5. AI Extracted / Inferred',
    badge: 'bg-amber-100 text-amber-900 border-amber-300',
  },
  INDEPENDENTLY_VERIFIED: {
    label: '6. Independently Verified',
    badge: 'bg-emerald-100 text-emerald-900 border-emerald-300',
  },
  CLAIM_REQUIRING_VERIFICATION: {
    label: '7. Claim Requiring Verification',
    badge: 'bg-stone-200 text-stone-800 border-stone-300',
  },
};

export const CompanyReconciliationErpView: React.FC<CompanyReconciliationErpViewProps> = ({
  lang,
  records,
  auditLogs,
  onAddRecord,
  onImportRecords,
  onToggleHumanVerified,
  onDeleteRecord,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'registers' | 'audit'>('registers');
  const [filterType, setFilterType] = useState<string>('ALL');
  const [filterBranch, setFilterBranch] = useState<string>('ALL');
  const [importStatus, setImportStatus] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  // New Entry Form
  const [date, setDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const [voucherRef, setVoucherRef] = useState<string>('');
  const [registerType, setRegisterType] =
    useState<CompanyReconciliationRecord['registerType']>('daily_sales');
  const [branch, setBranch] = useState<CompanyReconciliationRecord['branch']>('Barka');
  const [partyOrAccount, setPartyOrAccount] = useState<string>('');
  const [dailySales, setDailySales] = useState<string>('0.000');
  const [cashReceived, setCashReceived] = useState<string>('0.000');
  const [bankDeposit, setBankDeposit] = useState<string>('0.000');
  const [bankName, setBankName] = useState<CompanyReconciliationRecord['bankName']>('Bank Muscat');
  const [nazarDiaryRef, setNazarDiaryRef] = useState<string>('');
  const [sourceSystem, setSourceSystem] =
    useState<CompanyReconciliationRecord['sourceSystem']>('Manual');
  const [classification, setClassification] =
    useState<EvidenceClassification7Tier>('WORKER_STATEMENT');
  const [notes, setNotes] = useState<string>('');

  const filtered = useMemo(() => {
    return records.filter((r) => {
      if (filterType !== 'ALL' && r.registerType !== filterType) return false;
      if (filterBranch !== 'ALL' && r.branch !== filterBranch) return false;
      return true;
    });
  }, [records, filterType, filterBranch]);

  const totals = useMemo(() => {
    return filtered.reduce(
      (acc, r) => ({
        sales: acc.sales + (r.dailySalesOMR || 0),
        cash: acc.cash + (r.cashReceivedOMR || 0),
        bank: acc.bank + (r.bankDepositOMR || 0),
        variance: acc.variance + (r.shortageVarianceOMR || 0),
      }),
      { sales: 0, cash: 0, bank: 0, variance: 0 }
    );
  }, [filtered]);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const s = Number(dailySales) || 0;
    const c = Number(cashReceived) || 0;
    const b = Number(bankDeposit) || 0;
    const calcVariance = Number(Math.max(0, s - Math.max(c, b)).toFixed(3));
    onAddRecord({
      date,
      voucherRef: voucherRef.trim() || `ERP-${Date.now().toString().slice(-5)}`,
      registerType,
      branch,
      partyOrAccount: partyOrAccount.trim() || 'Branch Register Entry',
      dailySalesOMR: Number(s.toFixed(3)),
      cashReceivedOMR: Number(c.toFixed(3)),
      bankDepositOMR: Number(b.toFixed(3)),
      bankName,
      nazarDiaryRef: nazarDiaryRef.trim() || undefined,
      shortageVarianceOMR: calcVariance,
      sourceSystem,
      classification,
      humanVerified: false,
      notes: notes.trim() || 'Recorded in Company Accounts & Reconciliation ERP.',
    });
    setVoucherRef('');
    setPartyOrAccount('');
    setNotes('');
  };

  const handleImportFocusFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const text = String(reader.result || '').trim();
        const imported: Omit<CompanyReconciliationRecord, 'id' | 'createdAt'>[] = [];
        if (file.name.toLowerCase().endsWith('.json')) {
          const parsed = JSON.parse(text);
          const arr = Array.isArray(parsed)
            ? parsed
            : Array.isArray(parsed.records)
            ? parsed.records
            : [];
          for (const row of arr) {
            const s = Number(row.dailySalesOMR ?? row.sales ?? 0) || 0;
            const c = Number(row.cashReceivedOMR ?? row.cash ?? 0) || 0;
            const b = Number(row.bankDepositOMR ?? row.bankDeposit ?? row.deposit ?? 0) || 0;
            imported.push({
              date: String(row.date || new Date().toISOString().slice(0, 10)),
              voucherRef: String(row.voucherRef || row.voucher || `FS-${imported.length + 1}`),
              registerType: 'three_way_match',
              branch: row.branch === 'Mabellah' ? 'Mabellah' : 'Barka',
              partyOrAccount: String(
                row.partyOrAccount || row.account || 'Focus Soft Imported Ledger Row'
              ),
              dailySalesOMR: Number(s.toFixed(3)),
              cashReceivedOMR: Number(c.toFixed(3)),
              bankDepositOMR: Number(b.toFixed(3)),
              bankName: row.bankName === 'NBO' ? 'NBO' : 'Bank Muscat',
              nazarDiaryRef: row.nazarDiaryRef ? String(row.nazarDiaryRef) : undefined,
              shortageVarianceOMR: Number(Math.max(0, s - Math.max(c, b)).toFixed(3)),
              sourceSystem: 'Focus Soft',
              classification: 'AI_EXTRACTED_INFERRED',
              humanVerified: false,
              notes: String(row.notes || `Imported from Focus Soft JSON (${file.name})`),
            });
          }
        } else {
          // Parse CSV (Date,Voucher,Branch,Account,Sales,Cash,BankDeposit,BankName,NazarDiaryRef,Notes)
          const lines = text.split(/\r?\n/).filter((l) => l.trim());
          const startIdx = /date|voucher|sales/i.test(lines[0] || '') ? 1 : 0;
          for (let i = startIdx; i < lines.length; i++) {
            const cols = lines[i].split(',').map((col) => col.replace(/^"|"$/g, '').trim());
            if (cols.length < 4) continue;
            const s = Number(cols[4] || 0) || 0;
            const c = Number(cols[5] || 0) || 0;
            const b = Number(cols[6] || 0) || 0;
            imported.push({
              date: cols[0] || new Date().toISOString().slice(0, 10),
              voucherRef: cols[1] || `CSV-${i}`,
              registerType: 'three_way_match',
              branch: cols[2] === 'Mabellah' ? 'Mabellah' : 'Barka',
              partyOrAccount: cols[3] || 'Focus Soft CSV Entry',
              dailySalesOMR: Number(s.toFixed(3)),
              cashReceivedOMR: Number(c.toFixed(3)),
              bankDepositOMR: Number(b.toFixed(3)),
              bankName: cols[7] === 'NBO' ? 'NBO' : 'Bank Muscat',
              nazarDiaryRef: cols[8] || undefined,
              shortageVarianceOMR: Number(Math.max(0, s - Math.max(c, b)).toFixed(3)),
              sourceSystem: 'Focus Soft',
              classification: 'AI_EXTRACTED_INFERRED',
              humanVerified: false,
              notes: cols[9] || `Imported from Focus Soft CSV (${file.name})`,
            });
          }
        }
        if (imported.length === 0) {
          throw new Error('No valid ledger rows found in CSV/JSON.');
        }
        onImportRecords(imported);
        setImportStatus(
          lang === 'bn'
            ? `Focus Soft থেকে ${imported.length}টি রেকর্ড ইমপোর্ট হয়েছে (মানব-যাচাই অপেক্ষমাণ)।`
            : `Imported ${imported.length} records from ${file.name} (flagged for human verification).`
        );
      } catch (err) {
        setImportStatus(err instanceof Error ? err.message : 'Import failed.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleExportErpCsv = () => {
    const header = [
      'Date',
      'VoucherRef',
      'RegisterType',
      'Branch',
      'PartyOrAccount',
      'DailySales_OMR',
      'CashReceived_OMR',
      'BankDeposit_OMR',
      'BankName',
      'ShortageVariance_OMR',
      'Classification',
      'HumanVerified',
      'NazarDiaryRef',
      'Notes',
    ];
    const rows = records.map((r) =>
      [
        r.date,
        r.voucherRef,
        r.registerType,
        r.branch,
        r.partyOrAccount,
        r.dailySalesOMR.toFixed(3),
        r.cashReceivedOMR.toFixed(3),
        r.bankDepositOMR.toFixed(3),
        r.bankName || '',
        r.shortageVarianceOMR.toFixed(3),
        r.classification,
        r.humanVerified ? 'VERIFIED' : 'PENDING',
        r.nazarDiaryRef || '',
        r.notes,
      ]
        .map((c) => `"${String(c).replace(/"/g, '""')}"`)
        .join(',')
    );
    const blob = new Blob([[header.join(','), ...rows].join('\n')], {
      type: 'text/csv;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Company_ERP_3Way_Reconciliation_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* ERP Header */}
      <div className="bg-stone-900 text-white rounded-2xl p-6 border border-stone-800 shadow-md space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-xl bg-emerald-600/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shrink-0">
              <Landmark className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-white font-arabic-calligraphy">
                {lang === 'bn'
                  ? 'কোম্পানি অ্যাকাউন্টস ও থ্রি-ওয়ে রিকনসিলিয়েশন ERP (ব্যাংক · ক্যাশ · নজর ডায়েরি)'
                  : lang === 'ar'
                  ? 'نظام حسابات الشركة والمطابقة الثلاثية (المبيعات · الصندوق · إيداعات البنك · دفتر نزار)'
                  : 'Company Accounts & 3-Way Reconciliation ERP'}
              </h2>
              <p className="text-xs text-stone-300 mt-0.5">
                {lang === 'bn'
                  ? 'Daily Sales, Cash Receipt/Payment, Bank Muscat / NBO Deposit, Nazar Handwritten Diary ও Focus Soft CSV/JSON মিলিয়ে ৩-দশমিক OMR নিরীক্ষা ও অপরিবর্তনীয় অডিট লগ।'
                  : 'Track Daily Sales, Cash Closings, Bank Muscat / NBO Deposits, Nazar Handwritten Diary references, and Focus Soft CSV/JSON imports with strict 3-decimal OMR precision.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <input
              ref={fileRef}
              type="file"
              accept=".csv,.json,text/csv,application/json"
              onChange={handleImportFocusFile}
              className="hidden"
            />
            <button
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-bold"
            >
              <Upload className="w-4 h-4" />
              <span>Import Focus Soft CSV/JSON</span>
            </button>
            <button
              onClick={handleExportErpCsv}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-bold"
            >
              <Download className="w-4 h-4" />
              <span>Export 3-Way CSV</span>
            </button>
          </div>
        </div>

        {/* 3-Way Summary Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 text-xs">
          <div className="bg-stone-800/80 p-3 rounded-xl border border-stone-700">
            <span className="text-stone-400 text-[10px] font-mono block">DAILY SALES TOTAL</span>
            <strong className="text-base font-mono text-white">{totals.sales.toFixed(3)} OMR</strong>
          </div>
          <div className="bg-stone-800/80 p-3 rounded-xl border border-stone-700">
            <span className="text-stone-400 text-[10px] font-mono block">CASH RECEIVED TOTAL</span>
            <strong className="text-base font-mono text-sky-300">{totals.cash.toFixed(3)} OMR</strong>
          </div>
          <div className="bg-stone-800/80 p-3 rounded-xl border border-stone-700">
            <span className="text-stone-400 text-[10px] font-mono block">BANK DEPOSITS TOTAL</span>
            <strong className="text-base font-mono text-emerald-400">
              {totals.bank.toFixed(3)} OMR
            </strong>
          </div>
          <div className="bg-stone-800/80 p-3 rounded-xl border border-stone-700">
            <span className="text-stone-400 text-[10px] font-mono block">
              CONTAMINATED / VARIANCE
            </span>
            <strong className="text-base font-mono text-amber-300">
              {totals.variance.toFixed(3)} OMR
            </strong>
          </div>
        </div>
      </div>

      {importStatus && (
        <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 text-amber-950 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />
          <span>{importStatus}</span>
        </div>
      )}

      {/* Sub-navigation: Registers vs Immutable Audit Log */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs">
          <button
            onClick={() => setActiveSubTab('registers')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg font-bold ${
              activeSubTab === 'registers'
                ? 'bg-[#0c2340] text-white'
                : 'bg-white border border-stone-200 text-stone-700'
            }`}
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Reconciliation Registers ({records.length})</span>
          </button>
          <button
            onClick={() => setActiveSubTab('audit')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg font-bold ${
              activeSubTab === 'audit'
                ? 'bg-[#0c2340] text-white'
                : 'bg-white border border-stone-200 text-stone-700'
            }`}
          >
            <History className="w-4 h-4" />
            <span>Immutable Audit Log ({auditLogs.length})</span>
          </button>
        </div>

        {activeSubTab === 'registers' && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-stone-300 bg-white font-semibold"
            >
              <option value="ALL">All Register Types</option>
              <option value="daily_sales">Daily Sales</option>
              <option value="cash_receipt">Cash Receipt</option>
              <option value="cash_payment">Cash Payment</option>
              <option value="cash_closing">Daily Cash Closing</option>
              <option value="bank_deposit">Bank Deposit</option>
              <option value="nazar_diary">Nazar Diary Reference</option>
              <option value="three_way_match">3-Way Verified Match</option>
            </select>
            <select
              value={filterBranch}
              onChange={(e) => setFilterBranch(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-stone-300 bg-white font-semibold"
            >
              <option value="ALL">All Branches</option>
              <option value="Barka">Barka</option>
              <option value="Mabellah">Mabellah</option>
              <option value="Head Office">Head Office</option>
            </select>
          </div>
        )}
      </div>

      {activeSubTab === 'registers' ? (
        <div className="space-y-6">
          {/* Add New Register Entry Form */}
          <form
            onSubmit={handleAddSubmit}
            className="bg-white rounded-xl border border-stone-200 p-5 shadow-sm space-y-3 text-xs"
          >
            <div className="font-bold text-sm text-stone-900 flex items-center gap-2">
              <Plus className="w-4 h-4 text-emerald-700" />
              <span>
                {lang === 'bn'
                  ? 'নতুন সেলস / ব্যাংক ডিপোজিট / নজর ডায়েরি এন্ট্রি যোগ করুন'
                  : 'Add Sales, Cash Closing, Bank Deposit, or Nazar Diary Record'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="px-3 py-2 rounded-lg border border-stone-300 font-mono"
              />
              <input
                type="text"
                value={voucherRef}
                onChange={(e) => setVoucherRef(e.target.value)}
                placeholder="Voucher / Slip Ref (e.g. BM-2026-01)"
                className="px-3 py-2 rounded-lg border border-stone-300 font-mono"
              />
              <select
                value={registerType}
                onChange={(e) =>
                  setRegisterType(e.target.value as CompanyReconciliationRecord['registerType'])
                }
                className="px-3 py-2 rounded-lg border border-stone-300"
              >
                <option value="daily_sales">Daily Sales</option>
                <option value="cash_receipt">Cash Receipt</option>
                <option value="cash_payment">Cash Payment</option>
                <option value="cash_closing">Daily Cash Closing</option>
                <option value="bank_deposit">Bank Deposit</option>
                <option value="nazar_diary">Nazar Diary Reference</option>
                <option value="three_way_match">3-Way Reconciliation Match</option>
              </select>
              <select
                value={branch}
                onChange={(e) =>
                  setBranch(e.target.value as CompanyReconciliationRecord['branch'])
                }
                className="px-3 py-2 rounded-lg border border-stone-300"
              >
                <option value="Barka">Barka Branch</option>
                <option value="Mabellah">Mabellah Branch</option>
                <option value="Head Office">Head Office</option>
              </select>

              <input
                type="text"
                value={partyOrAccount}
                onChange={(e) => setPartyOrAccount(e.target.value)}
                placeholder="Account / Customer / Narration..."
                className="px-3 py-2 rounded-lg border border-stone-300 sm:col-span-2"
              />
              <select
                value={bankName}
                onChange={(e) =>
                  setBankName(e.target.value as CompanyReconciliationRecord['bankName'])
                }
                className="px-3 py-2 rounded-lg border border-stone-300"
              >
                <option value="Bank Muscat">Bank Muscat</option>
                <option value="NBO">National Bank of Oman (NBO)</option>
                <option value="Cash Closing">Cash Closing</option>
              </select>
              <select
                value={sourceSystem}
                onChange={(e) =>
                  setSourceSystem(e.target.value as CompanyReconciliationRecord['sourceSystem'])
                }
                className="px-3 py-2 rounded-lg border border-stone-300"
              >
                <option value="Manual">Manual Entry</option>
                <option value="Focus Soft">Focus Soft ERP</option>
                <option value="Nazar Diary">Nazar Handwritten Diary</option>
                <option value="Bank Statement">Bank Muscat / NBO Statement</option>
              </select>

              <div>
                <label className="block text-[10px] font-mono text-stone-500 mb-0.5">
                  Daily Sales (OMR)
                </label>
                <input
                  type="number"
                  step="0.001"
                  value={dailySales}
                  onChange={(e) => setDailySales(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-stone-300 font-mono"
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono text-stone-500 mb-0.5">
                  Cash Received (OMR)
                </label>
                <input
                  type="number"
                  step="0.001"
                  value={cashReceived}
                  onChange={(e) => setCashReceived(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-stone-300 font-mono"
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono text-stone-500 mb-0.5">
                  Bank Deposit (OMR)
                </label>
                <input
                  type="number"
                  step="0.001"
                  value={bankDeposit}
                  onChange={(e) => setBankDeposit(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-stone-300 font-mono"
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono text-stone-500 mb-0.5">
                  7-Tier Evidence Source
                </label>
                <select
                  value={classification}
                  onChange={(e) =>
                    setClassification(e.target.value as EvidenceClassification7Tier)
                  }
                  className="w-full px-2.5 py-2 rounded-lg border border-stone-300"
                >
                  {(Object.keys(CLASSIFICATION_LABELS) as EvidenceClassification7Tier[]).map(
                    (tier) => (
                      <option key={tier} value={tier}>
                        {CLASSIFICATION_LABELS[tier].label}
                      </option>
                    )
                  )}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                value={nazarDiaryRef}
                onChange={(e) => setNazarDiaryRef(e.target.value)}
                placeholder="Nazar Diary / Page Reference..."
                className="px-3 py-2 rounded-lg border border-stone-300"
              />
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Forensic verification note..."
                className="px-3 py-2 rounded-lg border border-stone-300 sm:col-span-2"
              />
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0c2340] hover:bg-[#173a66] text-white font-bold"
            >
              <Plus className="w-4 h-4 text-[#c6a44b]" />
              <span>Save ERP Ledger Entry</span>
            </button>
          </form>

          {/* Records Table */}
          <div className="bg-white rounded-xl border border-stone-200 shadow-sm overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-stone-100 text-stone-800 border-b border-stone-200">
                <tr>
                  <th className="p-3">Date / Voucher</th>
                  <th className="p-3">Account &amp; Branch</th>
                  <th className="p-3 text-right font-mono">Sales (OMR)</th>
                  <th className="p-3 text-right font-mono">Cash (OMR)</th>
                  <th className="p-3 text-right font-mono">Bank (OMR)</th>
                  <th className="p-3 text-right font-mono">Variance</th>
                  <th className="p-3">7-Tier &amp; Review</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200">
                {filtered.map((rec) => {
                  const tierInfo = CLASSIFICATION_LABELS[rec.classification];
                  return (
                    <tr key={rec.id} className="hover:bg-stone-50/70">
                      <td className="p-3 align-top">
                        <div className="font-mono font-bold text-stone-900">{rec.date}</div>
                        <div className="font-mono text-[10.5px] text-stone-500">
                          {rec.voucherRef}
                        </div>
                        <span className="inline-block mt-1 px-1.5 py-0.5 rounded bg-stone-100 text-[10px] font-mono">
                          {rec.sourceSystem}
                        </span>
                      </td>
                      <td className="p-3 align-top max-w-[260px]">
                        <div className="font-bold text-stone-900">{rec.partyOrAccount}</div>
                        <div className="text-[11px] text-stone-500">
                          {rec.branch} · {rec.bankName}
                        </div>
                        {rec.nazarDiaryRef && (
                          <div className="text-[10.5px] text-emerald-800 font-semibold mt-0.5">
                            Diary: {rec.nazarDiaryRef}
                          </div>
                        )}
                        <div className="text-[11px] text-stone-600 mt-1">{rec.notes}</div>
                      </td>
                      <td className="p-3 align-top text-right font-mono font-semibold">
                        {rec.dailySalesOMR.toFixed(3)}
                      </td>
                      <td className="p-3 align-top text-right font-mono font-semibold text-sky-900">
                        {rec.cashReceivedOMR.toFixed(3)}
                      </td>
                      <td className="p-3 align-top text-right font-mono font-semibold text-emerald-800">
                        {rec.bankDepositOMR.toFixed(3)}
                      </td>
                      <td className="p-3 align-top text-right font-mono font-bold">
                        <span
                          className={
                            rec.shortageVarianceOMR > 0 ? 'text-rose-700' : 'text-emerald-700'
                          }
                        >
                          {rec.shortageVarianceOMR.toFixed(3)}
                        </span>
                      </td>
                      <td className="p-3 align-top space-y-1.5">
                        <span
                          className={`inline-block px-2 py-0.5 rounded border text-[10px] font-bold ${tierInfo.badge}`}
                        >
                          {tierInfo.label}
                        </span>
                        <div>
                          <button
                            onClick={() => onToggleHumanVerified(rec.id)}
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold border ${
                              rec.humanVerified
                                ? 'bg-emerald-700 text-white border-emerald-700'
                                : 'bg-amber-50 text-amber-900 border-amber-300 hover:bg-amber-100'
                            }`}
                          >
                            {rec.humanVerified ? (
                              <>
                                <ShieldCheck className="w-3 h-3" />
                                <span>Human Approved</span>
                              </>
                            ) : (
                              <>
                                <CheckCircle2 className="w-3 h-3" />
                                <span>Mark Reviewed</span>
                              </>
                            )}
                          </button>
                        </div>
                      </td>
                      <td className="p-3 align-top text-right">
                        <button
                          onClick={() => onDeleteRecord(rec.id)}
                          className="p-1.5 text-stone-400 hover:text-rose-700 rounded"
                          title="Delete record"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Immutable Audit Log Tab */
        <div className="bg-white rounded-xl border border-stone-200 p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between border-b border-stone-200 pb-2.5">
            <h3 className="font-bold text-sm text-stone-900 flex items-center gap-2">
              <History className="w-4 h-4 text-[#0c2340]" />
              <span>Immutable IndexedDB Audit Log</span>
            </h3>
            <span className="text-[11px] font-mono text-stone-500">
              Append-Only Chain of Custody
            </span>
          </div>
          {auditLogs.length === 0 ? (
            <p className="text-xs text-stone-500 py-4 text-center">
              No audit log events recorded yet. Any ERP upload, verification, or OCR approval appends here automatically.
            </p>
          ) : (
            <div className="space-y-2 max-h-[420px] overflow-y-auto">
              {auditLogs.map((log) => (
                <div
                  key={log.id}
                  className="p-3 rounded-lg bg-stone-50 border border-stone-200 text-xs flex flex-wrap items-center justify-between gap-2"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-[#0c2340] text-white font-mono text-[10px] font-bold">
                        {log.action}
                      </span>
                      <span className="font-bold text-stone-900">{log.summary}</span>
                    </div>
                    <div className="text-[11px] text-stone-500 font-mono">
                      Actor: {log.actor} · Target: {log.targetId}
                    </div>
                  </div>
                  <span className="text-[10.5px] font-mono text-stone-500">
                    {log.timestamp.replace('T', ' ').slice(0, 19)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
