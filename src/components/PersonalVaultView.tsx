import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Lock,
  Unlock,
  KeyRound,
  Plus,
  Search,
  Eye,
  EyeOff,
  Copy,
  Check,
  Edit3,
  Trash2,
  ShieldAlert,
  ShieldCheck,
  Shield,
  Download,
  ExternalLink,
  X,
} from 'lucide-react';
import { Language } from '../types/legal';
import {
  PersonalCredentialItem,
  PersonalVaultBackupSchema,
  SecurityLevel,
  VaultCategory,
} from '../types/vault';

const PIN_STORAGE_KEY = 'maruf_vault_pin';
const DEFAULT_VAULT_PIN = '2026';

interface PersonalVaultViewProps {
  lang: Language;
  credentials: PersonalCredentialItem[];
  onAddCredential: (item: Omit<PersonalCredentialItem, 'id' | 'updatedAt'>) => void;
  onUpdateCredential: (item: PersonalCredentialItem) => void;
  onDeleteCredential: (id: string) => void;
}

const CATEGORY_META: {
  id: VaultCategory;
  labelBn: string;
  labelAr: string;
  labelEn: string;
}[] = [
  {
    id: 'identity_documents',
    labelBn: 'পরিচয় ও সরকারি নথি',
    labelAr: 'وثائق الهوية والجواز',
    labelEn: 'Identity Documents',
  },
  {
    id: 'finance_banking',
    labelBn: 'ব্যাংক ও ফিন্যান্স',
    labelAr: 'البنوك والمالية',
    labelEn: 'Finance & Banking',
  },
  {
    id: 'email_credentials',
    labelBn: 'ইমেইল ও রিকভারি',
    labelAr: 'البريد الإلكتروني',
    labelEn: 'Email Credentials',
  },
  {
    id: 'study_education',
    labelBn: 'পড়াশোনা ও সার্টিফিকেট',
    labelAr: 'الدراسة والشهادات',
    labelEn: 'Study & Education',
  },
  {
    id: 'web_accounts',
    labelBn: 'ওয়েব অ্যাকাউন্ট ও ড্রাইভ',
    labelAr: 'حسابات الويب والدرايف',
    labelEn: 'Web Accounts & Drive',
  },
  {
    id: 'phone_contacts',
    labelBn: 'জরুরি ফোন ও যোগাযোগ',
    labelAr: 'أرقام الهواتف والطوارئ',
    labelEn: 'Phone & Contacts',
  },
  {
    id: 'security_keys',
    labelBn: 'সিকিউরিটি কী ও কোড',
    labelAr: 'مفاتيح الأمان',
    labelEn: 'Security Keys',
  },
];

function readVaultPin(): string {
  try {
    const raw = localStorage.getItem(PIN_STORAGE_KEY);
    if (raw && /^\d{4,6}$/.test(raw)) return raw;
  } catch {
    // ignore
  }
  return DEFAULT_VAULT_PIN;
}

export const PersonalVaultView: React.FC<PersonalVaultViewProps> = ({
  lang,
  credentials,
  onAddCredential,
  onUpdateCredential,
  onDeleteCredential,
}) => {
  const [isUnlocked, setIsUnlocked] = useState<boolean>(false);
  const [pinInput, setPinInput] = useState<string>('');
  const [pinError, setPinError] = useState<string | null>(null);
  const [storedPin, setStoredPin] = useState<string>(() => readVaultPin());

  // Change PIN modal state
  const [showChangePinModal, setShowChangePinModal] = useState<boolean>(false);
  const [currentPinCheck, setCurrentPinCheck] = useState<string>('');
  const [newPinValue, setNewPinValue] = useState<string>('');
  const [confirmNewPinValue, setConfirmNewPinValue] = useState<string>('');
  const [changePinMsg, setChangePinMsg] = useState<string | null>(null);

  // Filter & Search
  const [activeCategory, setActiveCategory] = useState<VaultCategory | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Revealed password timers (auto-re-mask after 15s)
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const timersRef = useRef<Record<string, number>>({});

  // Toast
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Add / Edit Form Modal
  const [showForm, setShowForm] = useState<boolean>(false);
  const [editingItem, setEditingItem] = useState<PersonalCredentialItem | null>(null);
  const [formCategory, setFormCategory] = useState<VaultCategory>('identity_documents');
  const [formTitle, setFormTitle] = useState<string>('');
  const [formUrl, setFormUrl] = useState<string>('');
  const [formDocNo, setFormDocNo] = useState<string>('');
  const [formLoginId, setFormLoginId] = useState<string>('');
  const [formPassword, setFormPassword] = useState<string>('');
  const [formPhoneNo, setFormPhoneNo] = useState<string>('');
  const [formSecurityLevel, setFormSecurityLevel] = useState<SecurityLevel>('high');
  const [formRemarks, setFormRemarks] = useState<string>('');

  useEffect(() => {
    const refCopy = timersRef.current;
    return () => {
      Object.values(refCopy).forEach((t) => window.clearTimeout(t));
    };
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 2600);
  };

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === storedPin) {
      setIsUnlocked(true);
      setPinInput('');
      setPinError(null);
    } else {
      setPinError(
        lang === 'bn'
          ? 'ভুল পিন! ডিফল্ট পিন হলো 2026।'
          : lang === 'ar'
          ? 'رمز PIN غير صحيح! الرمز الافتراضي هو 2026.'
          : 'Incorrect PIN. Default initial PIN is 2026.'
      );
    }
  };

  const handleLockVault = () => {
    Object.values(timersRef.current).forEach((t) => window.clearTimeout(t));
    timersRef.current = {};
    setRevealedIds({});
    setIsUnlocked(false);
    setPinInput('');
  };

  const handleChangePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentPinCheck.trim() !== storedPin) {
      setChangePinMsg(
        lang === 'bn' ? 'বর্তমান পিন মিলেনি।' : 'Current PIN does not match.'
      );
      return;
    }
    if (!/^\d{4,6}$/.test(newPinValue.trim())) {
      setChangePinMsg(
        lang === 'bn'
          ? 'নতুন পিন অবশ্যই ৪ থেকে ৬ সংখ্যার হতে হবে।'
          : 'New PIN must be 4 to 6 digits.'
      );
      return;
    }
    if (newPinValue.trim() !== confirmNewPinValue.trim()) {
      setChangePinMsg(
        lang === 'bn' ? 'নতুন পিন দুটি এক নয়।' : 'New PIN confirmation does not match.'
      );
      return;
    }
    try {
      localStorage.setItem(PIN_STORAGE_KEY, newPinValue.trim());
    } catch {
      // ignore
    }
    setStoredPin(newPinValue.trim());
    setCurrentPinCheck('');
    setNewPinValue('');
    setConfirmNewPinValue('');
    setChangePinMsg(null);
    setShowChangePinModal(false);
    showToast(
      lang === 'bn' ? 'ভল্ট পিন সফলভাবে পরিবর্তন হয়েছে!' : 'Vault PIN updated successfully!'
    );
  };

  const handleToggleReveal = (id: string) => {
    if (revealedIds[id]) {
      if (timersRef.current[id]) window.clearTimeout(timersRef.current[id]);
      setRevealedIds((prev) => ({ ...prev, [id]: false }));
      return;
    }
    setRevealedIds((prev) => ({ ...prev, [id]: true }));
    if (timersRef.current[id]) window.clearTimeout(timersRef.current[id]);
    timersRef.current[id] = window.setTimeout(() => {
      setRevealedIds((prev) => ({ ...prev, [id]: false }));
    }, 15000);
  };

  const handleCopyValue = (key: string, value: string, label: string) => {
    navigator.clipboard.writeText(value);
    setCopiedId(key);
    showToast(
      lang === 'bn'
        ? `${label} ক্লিপবোর্ডে কপি হয়েছে!`
        : `${label} copied to clipboard!`
    );
    window.setTimeout(() => setCopiedId(null), 1800);
  };

  const openAddModal = () => {
    setEditingItem(null);
    setFormCategory(activeCategory === 'ALL' ? 'identity_documents' : activeCategory);
    setFormTitle('');
    setFormUrl('');
    setFormDocNo('');
    setFormLoginId('');
    setFormPassword('');
    setFormPhoneNo('');
    setFormSecurityLevel('high');
    setFormRemarks('');
    setShowForm(true);
  };

  const openEditModal = (item: PersonalCredentialItem) => {
    setEditingItem(item);
    setFormCategory(item.category);
    setFormTitle(item.title);
    setFormUrl(item.url || '');
    setFormDocNo(item.docNo || '');
    setFormLoginId(item.loginId || '');
    setFormPassword(item.password || '');
    setFormPhoneNo(item.phoneNo || '');
    setFormSecurityLevel(item.securityLevel);
    setFormRemarks(item.remarks || '');
    setShowForm(true);
  };

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) return;
    if (editingItem) {
      onUpdateCredential({
        ...editingItem,
        category: formCategory,
        title: formTitle.trim(),
        url: formUrl.trim() || undefined,
        docNo: formDocNo.trim() || undefined,
        loginId: formLoginId.trim() || undefined,
        password: formPassword.trim() || undefined,
        phoneNo: formPhoneNo.trim() || undefined,
        securityLevel: formSecurityLevel,
        remarks: formRemarks.trim() || undefined,
        updatedAt: new Date().toISOString(),
      });
      showToast(lang === 'bn' ? 'তথ্য আপডেট হয়েছে।' : 'Credential entry updated.');
    } else {
      onAddCredential({
        category: formCategory,
        title: formTitle.trim(),
        url: formUrl.trim() || undefined,
        docNo: formDocNo.trim() || undefined,
        loginId: formLoginId.trim() || undefined,
        password: formPassword.trim() || undefined,
        phoneNo: formPhoneNo.trim() || undefined,
        securityLevel: formSecurityLevel,
        remarks: formRemarks.trim() || undefined,
      });
      showToast(lang === 'bn' ? 'নতুন নথি ভল্টে সেভ হয়েছে।' : 'Credential added to Personal Vault.');
    }
    setShowForm(false);
  };

  const handleExportPersonalVaultJson = () => {
    const payload: PersonalVaultBackupSchema = {
      vaultOwner: 'Muhammad Habibur Rahman (Maruf)',
      schemaVersion: '3.0-isolated-personal-vault',
      exportedAt: new Date().toISOString(),
      credentials,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Habibur_Rahman_Maruf_Vault_Backup_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(
      lang === 'bn'
        ? 'পার্সোনাল ভল্ট ব্যাকআপ (JSON) ডাউনলোড হয়েছে!'
        : 'Personal Vault JSON exported!'
    );
  };

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return credentials.filter((item) => {
      if (activeCategory !== 'ALL' && item.category !== activeCategory) return false;
      if (!q) return true;
      return [
        item.title,
        item.docNo || '',
        item.loginId || '',
        item.phoneNo || '',
        item.remarks || '',
        item.url || '',
      ]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [credentials, activeCategory, searchQuery]);

  const securityBadge = (level: SecurityLevel) => {
    if (level === 'critical') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-rose-100 text-rose-800 border border-rose-300 text-[10px] font-mono font-bold uppercase">
          <ShieldAlert className="w-3 h-3" />
          CRITICAL
        </span>
      );
    }
    if (level === 'high') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300 text-[10px] font-mono font-bold uppercase">
          <ShieldCheck className="w-3 h-3" />
          HIGH
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-stone-100 text-stone-700 border border-stone-300 text-[10px] font-mono font-bold uppercase">
        <Shield className="w-3 h-3" />
        STANDARD
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Authorization Header Banner */}
      <div className="bg-stone-900 text-white rounded-2xl p-6 border border-stone-800 shadow-md space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-xl bg-amber-600/20 border border-amber-500/40 flex items-center justify-center text-amber-400 shrink-0">
              {isUnlocked ? <Unlock className="w-6 h-6" /> : <Lock className="w-6 h-6" />}
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-white font-arabic-calligraphy">
                {lang === 'bn'
                  ? 'পার্সোনাল ও স্টাডি সিকিউরিটি ভল্ট (PIN সুরক্ষিত)'
                  : lang === 'ar'
                  ? 'خزنة البيانات الشخصية والدراسية المحمية برمز PIN'
                  : 'Personal & Study Security Vault (PIN Protected)'}
              </h2>
              <p className="text-xs text-amber-300 font-semibold mt-1">
                মুহাম্মদ হাবিবুর রহমান (মারুফ) এর জন্য অনুমোদিত • Personal &amp; Study Purpose Security Vault for Web IDs, Passwords, Phone Numbers, Document Numbers &amp; Google Drive Archive.
              </p>
            </div>
          </div>

          {isUnlocked && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <button
                onClick={handleExportPersonalVaultJson}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-bold"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{lang === 'bn' ? 'ভল্ট JSON ব্যাকআপ' : 'Export Vault JSON'}</span>
              </button>
              <button
                onClick={() => {
                  setChangePinMsg(null);
                  setShowChangePinModal(true);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-200 border border-stone-700 font-bold"
              >
                <KeyRound className="w-3.5 h-3.5 text-amber-400" />
                <span>{lang === 'bn' ? 'PIN পরিবর্তন' : 'Change PIN'}</span>
              </button>
              <button
                onClick={handleLockVault}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-700 hover:bg-rose-600 text-white font-bold"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>{lang === 'bn' ? 'লক করুন' : 'Lock Vault'}</span>
              </button>
            </div>
          )}
        </div>

        <div className="bg-stone-800/80 border border-stone-700 rounded-lg px-3.5 py-2 text-[11px] text-stone-300 flex flex-wrap items-center justify-between gap-2">
          <span>
            {lang === 'bn'
              ? 'কঠোর পৃথকীকরণ নীতি: এই ভল্টের পাসওয়ার্ড বা ব্যক্তিগত তথ্য কখনোই আদালতের আইনি নথি বা পিটিশনে যুক্ত হয় না।'
              : 'Strict Data Isolation: Personal Vault credentials are stored locally in IndexedDB/browser storage and are NEVER bundled into Al Seeb Court or MOL filings.'}
          </span>
          <span className="font-mono text-amber-300 font-bold">
            Records: {credentials.length}
          </span>
        </div>
      </div>

      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed bottom-5 right-5 z-50 bg-stone-900 text-white border border-amber-500/60 px-4 py-2.5 rounded-xl shadow-xl text-xs font-bold flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-400" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Lock Screen OR Unlocked Vault */}
      {!isUnlocked ? (
        <div className="bg-white rounded-2xl border border-stone-200 p-8 shadow-sm max-w-md mx-auto text-center space-y-5">
          <div className="w-16 h-16 rounded-2xl bg-[#0c2340] text-[#c6a44b] flex items-center justify-center mx-auto shadow">
            <Lock className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-stone-900">
              {lang === 'bn'
                ? 'সিকিউরিটি ভল্ট আনলক করুন'
                : lang === 'ar'
                ? 'افتح الخزنة الشخصية برمز PIN'
                : 'Unlock Personal & Study Vault'}
            </h3>
            <p className="text-xs text-stone-600">
              {lang === 'bn'
                ? '৪–৬ সংখ্যার পিন লিখুন (প্রাথমিক ডিফল্ট পিন: 2026)'
                : 'Enter your 4–6 digit PIN to view credentials (default initial PIN: 2026).'}
            </p>
          </div>

          <form onSubmit={handleUnlock} className="space-y-3">
            <input
              type="password"
              inputMode="numeric"
              maxLength={6}
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
              placeholder="••••"
              className="w-full text-center text-2xl tracking-[0.6em] font-mono px-4 py-3 rounded-xl border-2 border-stone-300 focus:border-[#0c2340] focus:outline-none"
              autoFocus
            />
            {pinError && (
              <div className="text-xs font-bold text-rose-700 bg-rose-50 border border-rose-200 rounded-lg py-2 px-3">
                {pinError}
              </div>
            )}
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[#0c2340] hover:bg-[#173a66] text-white font-bold text-sm transition-colors shadow-sm"
            >
              {lang === 'bn' ? 'ভল্ট খুলুন' : lang === 'ar' ? 'فتح الخزنة' : 'Unlock Vault'}
            </button>
          </form>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Toolbar: Search + Add Button + Category Filter Tabs */}
          <div className="bg-white rounded-xl border border-stone-200 p-4 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="relative flex-1 min-w-[240px]">
                <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={
                    lang === 'bn'
                      ? 'শিরোনাম, নথি নম্বর, লগইন আইডি, ফোন বা মন্তব্য দিয়ে খুঁজুন...'
                      : 'Search across title, docNo, loginId, phoneNo, remarks...'
                  }
                  className="w-full pl-9 pr-4 py-2 text-xs rounded-lg border border-stone-300 focus:outline-none focus:ring-1 focus:ring-[#0c2340]"
                />
              </div>

              <button
                onClick={openAddModal}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0c2340] hover:bg-[#173a66] text-white text-xs font-bold shadow-sm"
              >
                <Plus className="w-4 h-4 text-[#c6a44b]" />
                <span>
                  {lang === 'bn'
                    ? 'নতুন নথি/পাসওয়ার্ড যোগ করুন'
                    : 'Add Credential / Doc'}
                </span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <button
                onClick={() => setActiveCategory('ALL')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-colors ${
                  activeCategory === 'ALL'
                    ? 'bg-amber-600 text-white'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                }`}
              >
                {lang === 'bn' ? `সবগুলো (${credentials.length})` : `All (${credentials.length})`}
              </button>
              {CATEGORY_META.map((cat) => {
                const count = credentials.filter((c) => c.category === cat.id).length;
                return (
                  <button
                    key={cat.id}
                    onClick={() => setActiveCategory(cat.id)}
                    className={`px-3 py-1.5 rounded-lg font-semibold transition-colors ${
                      activeCategory === cat.id
                        ? 'bg-[#0c2340] text-white'
                        : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                    }`}
                  >
                    {lang === 'bn' ? cat.labelBn : lang === 'ar' ? cat.labelAr : cat.labelEn} ({count})
                  </button>
                );
              })}
            </div>
          </div>

          {/* Credential Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredItems.map((item) => {
              const catInfo = CATEGORY_META.find((c) => c.id === item.category);
              const isRevealed = Boolean(revealedIds[item.id]);
              return (
                <div
                  key={item.id}
                  className="bg-white rounded-xl border border-stone-200 p-4 shadow-sm flex flex-col justify-between space-y-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-mono font-bold text-stone-500 uppercase block">
                          {catInfo
                            ? lang === 'bn'
                              ? catInfo.labelBn
                              : lang === 'ar'
                              ? catInfo.labelAr
                              : catInfo.labelEn
                            : item.category}
                        </span>
                        <h4 className="font-bold text-sm text-stone-900">{item.title}</h4>
                      </div>
                      {securityBadge(item.securityLevel)}
                    </div>

                    <div className="space-y-1.5 text-xs bg-stone-50 p-3 rounded-lg border border-stone-200">
                      {item.docNo && (
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-stone-500">Doc / Ref No:</span>
                          <div className="flex items-center gap-1.5 font-mono font-bold text-stone-900">
                            <span>{item.docNo}</span>
                            <button
                              onClick={() =>
                                handleCopyValue(`${item.id}-doc`, item.docNo || '', 'Document No')
                              }
                              className="p-1 text-stone-400 hover:text-[#0c2340]"
                              title="Copy"
                            >
                              {copiedId === `${item.id}-doc` ? (
                                <Check className="w-3.5 h-3.5 text-emerald-600" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        </div>
                      )}

                      {item.loginId && (
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-stone-500">Login / ID:</span>
                          <div className="flex items-center gap-1.5 font-mono font-semibold text-stone-800">
                            <span className="break-all">{item.loginId}</span>
                            <button
                              onClick={() =>
                                handleCopyValue(`${item.id}-login`, item.loginId || '', 'Login ID')
                              }
                              className="p-1 text-stone-400 hover:text-[#0c2340]"
                              title="Copy"
                            >
                              {copiedId === `${item.id}-login` ? (
                                <Check className="w-3.5 h-3.5 text-emerald-600" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        </div>
                      )}

                      {item.password && (
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-stone-500">Password / Key:</span>
                          <div className="flex items-center gap-1.5 font-mono">
                            <span className="px-2 py-0.5 rounded bg-white border border-stone-200 font-bold text-stone-900">
                              {isRevealed ? item.password : '••••••••'}
                            </span>
                            <button
                              onClick={() => handleToggleReveal(item.id)}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-stone-200 hover:bg-stone-300 text-stone-800 text-[10px] font-bold"
                            >
                              {isRevealed ? (
                                <>
                                  <EyeOff className="w-3 h-3" />
                                  <span>Hide</span>
                                </>
                              ) : (
                                <>
                                  <Eye className="w-3 h-3" />
                                  <span>Show (15s)</span>
                                </>
                              )}
                            </button>
                            <button
                              onClick={() =>
                                handleCopyValue(`${item.id}-pw`, item.password || '', 'Password')
                              }
                              className="p-1 text-stone-400 hover:text-[#0c2340]"
                              title="Copy Password"
                            >
                              {copiedId === `${item.id}-pw` ? (
                                <Check className="w-3.5 h-3.5 text-emerald-600" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        </div>
                      )}

                      {item.phoneNo && (
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-stone-500">Phone:</span>
                          <div className="flex items-center gap-1.5 font-mono text-stone-800 font-semibold">
                            <span>{item.phoneNo}</span>
                            <button
                              onClick={() =>
                                handleCopyValue(`${item.id}-ph`, item.phoneNo || '', 'Phone Number')
                              }
                              className="p-1 text-stone-400 hover:text-[#0c2340]"
                              title="Copy"
                            >
                              {copiedId === `${item.id}-ph` ? (
                                <Check className="w-3.5 h-3.5 text-emerald-600" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        </div>
                      )}

                      {item.url && (
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-stone-500">URL:</span>
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-blue-700 hover:underline font-mono truncate max-w-[240px]"
                          >
                            <ExternalLink className="w-3 h-3 shrink-0" />
                            <span className="truncate">{item.url}</span>
                          </a>
                        </div>
                      )}
                    </div>

                    {item.remarks && (
                      <p className="text-xs text-stone-600 leading-relaxed">{item.remarks}</p>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-stone-100 text-[11px]">
                    <span className="font-mono text-stone-400">
                      Updated: {item.updatedAt.slice(0, 10)}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => openEditModal(item)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-stone-100 hover:bg-stone-200 text-stone-800 font-semibold"
                      >
                        <Edit3 className="w-3 h-3" />
                        <span>{lang === 'bn' ? 'এডিট' : 'Edit'}</span>
                      </button>

                      {confirmDeleteId === item.id ? (
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => {
                              onDeleteCredential(item.id);
                              setConfirmDeleteId(null);
                            }}
                            className="px-2 py-1 rounded bg-rose-700 text-white font-bold"
                          >
                            Confirm
                          </button>
                          <button
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2 py-1 rounded bg-stone-200 text-stone-800"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setConfirmDeleteId(item.id)}
                          className="p-1.5 text-stone-400 hover:text-rose-700 rounded"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Change PIN Modal */}
      {showChangePinModal && (
        <div className="fixed inset-0 z-50 bg-stone-950/75 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-2xl border border-stone-200 space-y-4">
            <div className="flex items-center justify-between border-b border-stone-200 pb-2.5">
              <h4 className="font-bold text-sm text-stone-900">
                {lang === 'bn' ? 'ভল্ট PIN পরিবর্তন করুন' : 'Change Security Vault PIN'}
              </h4>
              <button
                onClick={() => setShowChangePinModal(false)}
                className="p-1 text-stone-400 hover:text-stone-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleChangePinSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-stone-700 mb-1">Current PIN</label>
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  value={currentPinCheck}
                  onChange={(e) => setCurrentPinCheck(e.target.value.replace(/\D/g, ''))}
                  className="w-full px-3 py-2 rounded-lg border border-stone-300 font-mono"
                />
              </div>
              <div>
                <label className="block font-semibold text-stone-700 mb-1">
                  New PIN (4–6 Digits)
                </label>
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  value={newPinValue}
                  onChange={(e) => setNewPinValue(e.target.value.replace(/\D/g, ''))}
                  className="w-full px-3 py-2 rounded-lg border border-stone-300 font-mono"
                />
              </div>
              <div>
                <label className="block font-semibold text-stone-700 mb-1">Confirm New PIN</label>
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  value={confirmNewPinValue}
                  onChange={(e) => setConfirmNewPinValue(e.target.value.replace(/\D/g, ''))}
                  className="w-full px-3 py-2 rounded-lg border border-stone-300 font-mono"
                />
              </div>
              {changePinMsg && (
                <div className="text-rose-700 font-bold bg-rose-50 p-2 rounded border border-rose-200">
                  {changePinMsg}
                </div>
              )}
              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-[#0c2340] hover:bg-[#173a66] text-white font-bold"
              >
                Save New PIN
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Add / Edit Credential Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-stone-950/75 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-5 shadow-2xl border border-stone-200 space-y-4 my-6">
            <div className="flex items-center justify-between border-b border-stone-200 pb-2.5">
              <h4 className="font-bold text-sm text-stone-900">
                {editingItem
                  ? lang === 'bn'
                    ? 'ভল্ট তথ্য এডিট করুন'
                    : 'Edit Vault Entry'
                  : lang === 'bn'
                  ? 'ভল্টে নতুন নথি বা অ্যাকাউন্ট যোগ করুন'
                  : 'Add New Vault Entry'}
              </h4>
              <button
                onClick={() => setShowForm(false)}
                className="p-1 text-stone-400 hover:text-stone-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSubmitForm} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">Category</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as VaultCategory)}
                    className="w-full px-2.5 py-2 rounded-lg border border-stone-300"
                  >
                    {CATEGORY_META.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.labelEn}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">Security Level</label>
                  <select
                    value={formSecurityLevel}
                    onChange={(e) => setFormSecurityLevel(e.target.value as SecurityLevel)}
                    className="w-full px-2.5 py-2 rounded-lg border border-stone-300"
                  >
                    <option value="critical">CRITICAL</option>
                    <option value="high">HIGH</option>
                    <option value="standard">STANDARD</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-stone-700 mb-1">Title *</label>
                <input
                  type="text"
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="e.g. Oman Civil ID / Gmail Study Account / Bank Muscat"
                  className="w-full px-3 py-2 rounded-lg border border-stone-300"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">
                    Document / Ref Number
                  </label>
                  <input
                    type="text"
                    value={formDocNo}
                    onChange={(e) => setFormDocNo(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-stone-300 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">Phone Number</label>
                  <input
                    type="text"
                    value={formPhoneNo}
                    onChange={(e) => setFormPhoneNo(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-stone-300 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">Login ID / Email</label>
                  <input
                    type="text"
                    value={formLoginId}
                    onChange={(e) => setFormLoginId(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-stone-300 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">
                    Password / Secret PIN
                  </label>
                  <input
                    type="password"
                    value={formPassword}
                    onChange={(e) => setFormPassword(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-stone-300 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-stone-700 mb-1">Portal / Drive URL</label>
                <input
                  type="url"
                  value={formUrl}
                  onChange={(e) => setFormUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3 py-2 rounded-lg border border-stone-300 font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-stone-700 mb-1">Remarks</label>
                <textarea
                  rows={2}
                  value={formRemarks}
                  onChange={(e) => setFormRemarks(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-stone-300"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2 rounded-lg border border-stone-300 text-stone-700 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-[#0c2340] hover:bg-[#173a66] text-white font-bold"
                >
                  {editingItem ? 'Save Changes' : 'Add to Vault'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
