import React from 'react';
import { Printer, Shield, Languages, Landmark, HardDrive, Sliders } from 'lucide-react';
import { Language } from '../types/legal';
import { MENU_MODULE_DEFINITIONS } from '../data/controlDefaults';

interface HeaderProps {
  currentTab: string;
  onSelectTab: (tab: string) => void;
  visibleTabs: Record<string, boolean>;
  lang: Language;
  onSelectLang: (lang: Language) => void;
  onTriggerPrint: () => void;
  onOpenSanadModal: () => void;
  onOpenBackupModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  onSelectTab,
  visibleTabs,
  lang,
  onSelectLang,
  onTriggerPrint,
  onOpenSanadModal,
  onOpenBackupModal,
}) => {
  const activeTabs = MENU_MODULE_DEFINITIONS.filter(
    (tab) => tab.id === 'control-studio' || visibleTabs[tab.id] !== false
  );

  return (
    <header className="no-print sticky top-0 z-40 bg-stone-900 border-b border-stone-800 text-stone-100 shadow-sm">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3">
          {/* Zone 1: Single-element Brand Title */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="w-8 h-8 rounded-lg bg-amber-600/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Landmark className="w-4 h-4" />
            </div>
            <span className="text-sm sm:text-base font-bold tracking-tight text-white font-arabic-calligraphy whitespace-nowrap">
              {lang === 'ar'
                ? 'ملف المحكمة العمالية — عُمان'
                : lang === 'bn'
                ? 'ওমান শ্রম আদালত ফাইল'
                : 'Oman Labour Court Dossier'}
            </span>
          </div>

          {/* Zone 2: Dynamic Navigation Links (Controlled by Settings Panel) */}
          <nav className="hidden xl:flex items-center gap-1 overflow-x-auto scrollbar-none">
            {activeTabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => onSelectTab(tab.id)}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
                  currentTab === tab.id
                    ? 'bg-amber-600 text-white shadow-sm'
                    : 'text-stone-300 hover:text-white hover:bg-stone-800'
                }`}
              >
                {lang === 'ar' ? tab.labelAr : lang === 'bn' ? tab.labelBn : tab.labelEn}
              </button>
            ))}
          </nav>

          {/* Zone 3: Primary Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              onClick={() => onSelectTab('control-studio')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-bold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                currentTab === 'control-studio'
                  ? 'bg-amber-600 text-white'
                  : 'bg-stone-800 hover:bg-stone-700 text-stone-200 border border-stone-700'
              }`}
              title="Custom Control System & AI Lab Settings"
            >
              <Sliders className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden md:inline">
                {lang === 'ar' ? 'الإعدادات' : lang === 'bn' ? 'কন্ট্রোল' : 'Settings'}
              </span>
            </button>

            <button
              onClick={onOpenBackupModal}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-blue-700 hover:bg-blue-600 text-white text-xs font-bold rounded-md transition-colors shadow-sm whitespace-nowrap shrink-0"
              title="Backup, Restore & Download Full Web HTML"
            >
              <HardDrive className="w-3.5 h-3.5 text-blue-200" />
              <span className="hidden sm:inline">
                {lang === 'ar' ? 'نسخ احتياطي / HTML' : lang === 'bn' ? 'ব্যাকআপ ও HTML' : 'Backup / HTML'}
              </span>
            </button>

            <button
              onClick={onOpenSanadModal}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-rose-700 hover:bg-rose-600 text-white text-xs font-bold rounded-md transition-colors shadow-sm whitespace-nowrap shrink-0"
              title="خطاب تظلم لإلغاء بلاغ الهروب الكيدي (سند)"
            >
              <Shield className="w-3.5 h-3.5 text-rose-200" />
              <span className="hidden md:inline">
                {lang === 'ar' ? 'تظلم الهروب' : lang === 'bn' ? 'হুরুপ বাতিল' : 'Grievance'}
              </span>
            </button>

            <div className="flex items-center bg-stone-800 p-0.5 rounded-md border border-stone-700 text-xs shrink-0">
              <Languages className="w-3.5 h-3.5 text-stone-400 mx-1 hidden sm:block" />
              <button
                onClick={() => onSelectLang('ar')}
                className={`px-1.5 py-0.5 rounded font-medium transition-colors ${
                  lang === 'ar' ? 'bg-amber-600 text-white' : 'text-stone-300 hover:text-white'
                }`}
              >
                عربي
              </button>
              <button
                onClick={() => onSelectLang('bn')}
                className={`px-1.5 py-0.5 rounded font-medium transition-colors ${
                  lang === 'bn' ? 'bg-amber-600 text-white' : 'text-stone-300 hover:text-white'
                }`}
              >
                বাংলা
              </button>
              <button
                onClick={() => onSelectLang('en')}
                className={`px-1.5 py-0.5 rounded font-medium transition-colors ${
                  lang === 'en' ? 'bg-amber-600 text-white' : 'text-stone-300 hover:text-white'
                }`}
              >
                EN
              </button>
            </div>

            <button
              onClick={onTriggerPrint}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium rounded-md transition-colors shadow-sm whitespace-nowrap shrink-0"
              title="Print & Export Center (PDF · Excel · CSV · Text · HTML)"
            >
              <Printer className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                {lang === 'ar'
                  ? 'طباعة وتصدير'
                  : lang === 'bn'
                  ? 'প্রিন্ট ও এক্সপোর্ট'
                  : 'Print / Export'}
              </span>
            </button>
          </div>
        </div>

        {/* Tablet/Mobile secondary tab strip */}
        <div className="xl:hidden flex items-center gap-1 overflow-x-auto py-2 border-t border-stone-800 scrollbar-none">
          {activeTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => onSelectTab(tab.id)}
              className={`px-2.5 py-1 text-xs font-medium rounded whitespace-nowrap shrink-0 transition-colors ${
                currentTab === tab.id
                  ? 'bg-amber-600 text-white'
                  : 'text-stone-400 hover:text-white hover:bg-stone-800'
              }`}
            >
              {lang === 'ar' ? tab.labelAr : lang === 'bn' ? tab.labelBn : tab.labelEn}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
};
