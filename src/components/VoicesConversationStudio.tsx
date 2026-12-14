import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Radio,
  Send,
  Trash2,
  Download,
  Scale,
  BookOpen,
  Copy,
  Check,
  Sparkles,
  Loader2,
  AlertCircle,
  Headphones,
  MessageSquare,
} from 'lucide-react';
import {
  AiProviderId,
  CaseMetadata,
  ControlSystemSettings,
  Language,
  VeritasEvidenceItem,
} from '../types/legal';

type VoicePersona = 'counsel' | 'judge' | 'mol-officer' | 'interpreter';
type VoiceEngineMode = 'hybrid' | 'gemini-live';

interface VoiceTurn {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  providerLabel?: string;
  model?: string;
  durationMs?: number;
}

interface VoicesConversationStudioProps {
  lang: Language;
  settings: ControlSystemSettings;
  caseMetadata: CaseMetadata;
  evidenceItems: VeritasEvidenceItem[];
  onAddResearch: (title: string, statutoryRef: string, summary: string, sourceProvider: string) => void;
  onAppendToPetition: (text: string) => void;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

function pcmFloat32ToBase64(float32: Float32Array): string {
  const int16 = new Int16Array(float32.length);
  for (let i = 0; i < float32.length; i++) {
    const s = Math.max(-1, Math.min(1, float32[i]));
    int16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
  }
  const bytes = new Uint8Array(int16.buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64PcmToFloat32(base64: string): Float32Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const int16 = new Int16Array(bytes.buffer);
  const float32 = new Float32Array(int16.length);
  for (let i = 0; i < int16.length; i++) {
    float32[i] = int16[i] / 0x8000;
  }
  return float32;
}

const PERSONA_LIST: Array<{
  id: VoicePersona;
  labelAr: string;
  labelBn: string;
  labelEn: string;
  descBn: string;
  descEn: string;
  descAr: string;
}> = [
  {
    id: 'counsel',
    labelAr: 'المستشار القانوني الصوتي',
    labelBn: 'আইনি পরামর্শদাতা (Voice Advisor)',
    labelEn: 'Legal Voice Advisor',
    descBn: 'ওমান শ্রম আইন ৫৩/২০২৩ অনুযায়ী বাংলা/আরবি/ইংরেজিতে সরাসরি পরামর্শ দেয়।',
    descEn: 'Conversational advice grounded in Royal Decree 53/2023 and your evidence.',
    descAr: 'استشارة صوتية فورية حول قانون العمل العماني 53/2023 وملف الدعوى.',
  },
  {
    id: 'judge',
    labelAr: 'محاكي قاضي محكمة بركاء',
    labelBn: 'বারকা আদালতের বিচারক সিমুলেটর',
    labelEn: 'Barka Court Judge Sim',
    descBn: 'বিচারক যেমন প্রশ্ন করেন, ঠিক তেমন প্রশ্ন করে আপনার মুখস্থ ও আত্মবিশ্বাস যাচাই করে।',
    descEn: 'Simulates real Barka Primary Court questions and coaches your oral response.',
    descAr: 'يحاكي أسئلة قاضي الدائرة العمالية ببركاء لتدريبك على المرافعة الشفهية.',
  },
  {
    id: 'mol-officer',
    labelAr: 'محاكي باحث وزارة العمل',
    labelBn: 'শ্রম মন্ত্রণালয় কর্মকর্তা সিমুলেটর',
    labelEn: 'MOL Settlement Officer',
    descBn: 'শ্রম মন্ত্রণালয়ের মীমাংসা বৈঠকের মতো প্রশ্নোত্তরে অনুশীলন করুন।',
    descEn: 'Practices MOL conciliation dialogue on Huroob DCA-20260802114 & WPS records.',
    descAr: 'يحاكي جلسة التسوية بوزارة العمل حول الشكوى REF2603150080 وبلاغ ترك العمل.',
  },
  {
    id: 'interpreter',
    labelAr: 'المترجم الفوري (عربي ↔ بنغالي)',
    labelBn: 'লাইভ দোভাষী (বাংলা ↔ আরবি)',
    labelEn: 'Court Voice Interpreter',
    descBn: 'আপনি বাংলা বা ইংরেজিতে যা বলবেন, তাৎক্ষণিক আদালতের আরবিতে বলে শোনাবে।',
    descEn: 'Translates your spoken Bangla/English words into formal Omani courtroom Arabic aloud.',
    descAr: 'يترجم حديثك بالبنغالية أو الإنجليزية إلى عربية قانونية فصحى منطوقة فوراً.',
  },
];

export const VoicesConversationStudio: React.FC<VoicesConversationStudioProps> = ({
  lang,
  settings,
  caseMetadata,
  evidenceItems,
  onAddResearch,
  onAppendToPetition,
}) => {
  const [persona, setPersona] = useState<VoicePersona>('counsel');
  const [voiceLang, setVoiceLang] = useState<Language>(lang);
  const [engineMode, setEngineMode] = useState<VoiceEngineMode>('hybrid');
  const [handsFree, setHandsFree] = useState<boolean>(true);
  const [autoSpeak, setAutoSpeak] = useState<boolean>(true);
  const [speechRate, setSpeechRate] = useState<number>(1.0);
  const [geminiVoiceName, setGeminiVoiceName] = useState<string>('Zephyr');

  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedBrowserVoiceURI, setSelectedBrowserVoiceURI] = useState<string>('');

  const [turns, setTurns] = useState<VoiceTurn[]>(() => [
    {
      id: 'welcome-turn',
      role: 'assistant',
      text:
        lang === 'bn'
          ? 'আসসালামু আলাইকুম। আমি আপনার ওমান শ্রম মামলার ভয়েস সহকারী। নিচের মাইক্রোফোন বাটনে চাপ দিয়ে বাংলা, আরবি বা ইংরেজিতে কথা বলুন—আমি সাথে সাথে কণ্ঠে উত্তর দেব।'
          : lang === 'ar'
          ? 'مرحباً بك في محادثة المساعد القانوني الصوتي. اضغط على زر الميكروفون وتحدث بالعربية أو البنغالية أو الإنجليزية وسأجيبك صوتياً فوراً.'
          : 'Welcome to Live Voices Conversation. Press the microphone button and speak in Bangla, Arabic, or English—I will respond aloud and keep a full transcript.',
      timestamp: new Date().toISOString(),
      providerLabel: 'Veritas Voice Ready',
    },
  ]);

  const [isListening, setIsListening] = useState<boolean>(false);
  const [isRecordingFallback, setIsRecordingFallback] = useState<boolean>(false);
  const [interimTranscript, setInterimTranscript] = useState<string>('');
  const [draftInput, setDraftInput] = useState<string>('');
  const [isThinking, setIsThinking] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Gemini Live WebSocket state
  const [liveConnected, setLiveConnected] = useState<boolean>(false);
  const [liveConnecting, setLiveConnecting] = useState<boolean>(false);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaChunksRef = useRef<Blob[]>([]);
  const audioElemRef = useRef<HTMLAudioElement | null>(null);
  const scrollAnchorRef = useRef<HTMLDivElement | null>(null);

  // Live API AudioContext refs
  const liveWsRef = useRef<WebSocket | null>(null);
  const inputAudioCtxRef = useRef<AudioContext | null>(null);
  const outputAudioCtxRef = useRef<AudioContext | null>(null);
  const liveStreamRef = useRef<MediaStream | null>(null);
  const liveNextStartRef = useRef<number>(0);

  // Stable refs for hands-free resume inside speech callbacks
  const handsFreeRef = useRef<boolean>(handsFree);
  const engineModeRef = useRef<VoiceEngineMode>(engineMode);
  const voiceLangRef = useRef<Language>(voiceLang);
  const personaRef = useRef<VoicePersona>(persona);
  const turnsRef = useRef<VoiceTurn[]>(turns);

  useEffect(() => {
    handsFreeRef.current = handsFree;
  }, [handsFree]);
  useEffect(() => {
    engineModeRef.current = engineMode;
  }, [engineMode]);
  useEffect(() => {
    voiceLangRef.current = voiceLang;
  }, [voiceLang]);
  useEffect(() => {
    personaRef.current = persona;
  }, [persona]);
  useEffect(() => {
    turnsRef.current = turns;
    scrollAnchorRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [turns]);

  useEffect(() => {
    setVoiceLang(lang);
  }, [lang]);

  // Load browser SpeechSynthesis voices
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices();
      setAvailableVoices(list);
    };
    loadVoices();
    window.speechSynthesis.addEventListener('voiceschanged', loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', loadVoices);
    };
  }, []);

  const filteredVoices = useMemo(() => {
    const prefix = voiceLang === 'bn' ? 'bn' : voiceLang === 'ar' ? 'ar' : 'en';
    const matched = availableVoices.filter((v) => v.lang.toLowerCase().startsWith(prefix));
    return matched.length > 0 ? matched : availableVoices;
  }, [availableVoices, voiceLang]);

  const stopAllSpeech = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (audioElemRef.current) {
      audioElemRef.current.pause();
      audioElemRef.current = null;
    }
    setIsSpeaking(false);
  }, []);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onend = null;
        recognitionRef.current.stop();
      } catch {
        // ignore stop error
      }
      recognitionRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setIsListening(false);
    setIsRecordingFallback(false);
    setInterimTranscript('');
  }, []);

  // Forward ref to start listening cleanly after TTS completes
  const startListeningRef = useRef<() => void>(() => {});

  const speakText = useCallback(
    async (text: string, resumeAfterSpeech = false) => {
      const cleanText = text.replace(/[*#_`>|]/g, ' ').replace(/\s+/g, ' ').trim();
      if (!cleanText) return;

      stopAllSpeech();
      setIsSpeaking(true);

      const maybeResume = () => {
        setIsSpeaking(false);
        if (resumeAfterSpeech && handsFreeRef.current && engineModeRef.current === 'hybrid') {
          setTimeout(() => {
            startListeningRef.current();
          }, 300);
        }
      };

      // Try Gemini TTS first only if Gemini provider is enabled in settings
      if (settings.aiProviders.gemini.enabled) {
        try {
          const ttsRes = await fetch('/api/voice/tts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              text: cleanText.slice(0, 900),
              voiceName: geminiVoiceName,
            }),
          });
          if (ttsRes.ok) {
            const ttsData = (await ttsRes.json()) as {
              status?: string;
              audioBase64?: string;
              mimeType?: string;
            };
            if (ttsData.status === 'ok' && ttsData.audioBase64) {
              const audio = new Audio(
                `data:${ttsData.mimeType || 'audio/wav'};base64,${ttsData.audioBase64}`
              );
              audio.playbackRate = speechRate;
              audioElemRef.current = audio;
              audio.onended = maybeResume;
              audio.onerror = maybeResume;
              await audio.play();
              return;
            }
          }
        } catch {
          // Gracefully fall through to native browser SpeechSynthesis
        }
      }

      // Browser Web Speech Synthesis (zero-latency multilingual fallback)
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        const utter = new SpeechSynthesisUtterance(cleanText);
        const langCode =
          voiceLangRef.current === 'bn'
            ? 'bn-BD'
            : voiceLangRef.current === 'ar'
            ? 'ar-SA'
            : 'en-US';
        utter.lang = langCode;
        utter.rate = speechRate;

        const chosenVoice =
          availableVoices.find((v) => v.voiceURI === selectedBrowserVoiceURI) ||
          availableVoices.find((v) =>
            v.lang.toLowerCase().startsWith(voiceLangRef.current)
          );
        if (chosenVoice) {
          utter.voice = chosenVoice;
        }

        utter.onend = maybeResume;
        utter.onerror = maybeResume;
        window.speechSynthesis.speak(utter);
      } else {
        maybeResume();
      }
    },
    [
      availableVoices,
      geminiVoiceName,
      selectedBrowserVoiceURI,
      settings.aiProviders.gemini.enabled,
      speechRate,
      stopAllSpeech,
    ]
  );

  const sendSpokenMessage = useCallback(
    async (textInput: string) => {
      const cleaned = textInput.trim();
      if (!cleaned) return;

      stopListening();
      stopAllSpeech();
      setStatusError(null);
      setDraftInput('');

      const userTurn: VoiceTurn = {
        id: `u-${Date.now()}`,
        role: 'user',
        text: cleaned,
        timestamp: new Date().toISOString(),
      };
      setTurns((prev) => [...prev, userTurn]);

      // If Gemini Live WebSocket session is open, send text turn straight into Live session
      if (engineModeRef.current === 'gemini-live' && liveWsRef.current?.readyState === 1) {
        liveWsRef.current.send(JSON.stringify({ text: cleaned }));
        return;
      }

      setIsThinking(true);
      try {
        const preferredOrder: AiProviderId[] = [
          'gemini',
          'wai',
          'openrouter',
          'groq',
          'free-local',
          'openai',
          'deepseek',
        ];
        const enabledProviders = preferredOrder.filter(
          (p) => settings.aiProviders[p]?.enabled
        );
        const baseProviders: AiProviderId[] =
          enabledProviders.length > 0
            ? enabledProviders
            : ['wai', 'openrouter', 'groq', 'free-local'];
        const providersToTry: AiProviderId[] = baseProviders.includes('free-local')
          ? baseProviders
          : [...baseProviders, 'free-local'];

        const caseSummary = `Worker: ${caseMetadata.workerNameAr} (${caseMetadata.workerNameEn}), Civil ID: ${caseMetadata.civilId}, Joining: ${caseMetadata.employmentStartDate} (${caseMetadata.serviceYears} yrs), Employer: ${caseMetadata.employerNameAr} (CR ${caseMetadata.commercialRegNo}), Court Case: ${caseMetadata.sjcCaseNo}, MOL Complaints: ${caseMetadata.molComplaintRef} (15/03/2026) & REF2607290085, Huroob: ${caseMetadata.desertionRefApproved} (submitted 02/08/2026 after rejected DCA-20260615063), WPS Salary: ${caseMetadata.actualMonthlySalaryOMR} OMR vs Contract: ${caseMetadata.contractRegisteredSalaryOMR} OMR, Passport A16392355 retained.`;

        const evidenceContext = evidenceItems
          .slice(0, 18)
          .map((e) => `${e.id} [${e.status}]: ${e.titleAr}`)
          .join('\n');

        const res = await fetch('/api/voice/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            persona: personaRef.current,
            language: voiceLangRef.current,
            message: cleaned,
            history: turnsRef.current.slice(-8).map((t) => ({
              role: t.role,
              text: t.text,
            })),
            caseSummary,
            evidenceContext,
            providers: providersToTry,
            modelOverrides: {
              'free-local': settings.aiProviders['free-local']?.model,
              gemini: settings.aiProviders.gemini?.model,
              wai: settings.aiProviders.wai?.model,
              openrouter: settings.aiProviders.openrouter?.model,
              groq: settings.aiProviders.groq?.model,
              deepseek: settings.aiProviders.deepseek?.model,
              openai: settings.aiProviders.openai?.model,
            },
          }),
        });

        if (!res.ok) {
          throw new Error(`Server returned HTTP ${res.status}`);
        }

        const data = (await res.json()) as {
          winner?: {
            status: string;
            label: string;
            model: string;
            durationMs: number;
            output: string;
          } | null;
          results?: Array<{ provider: string; error?: string }>;
        };

        if (!data.winner || !data.winner.output) {
          const errs = (data.results || [])
            .map((r) => `${r.provider}: ${r.error || 'failed'}`)
            .join(' | ');
          throw new Error(errs || 'No enabled AI voice provider responded.');
        }

        const assistantTurn: VoiceTurn = {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: data.winner.output,
          timestamp: new Date().toISOString(),
          providerLabel: data.winner.label,
          model: data.winner.model,
          durationMs: data.winner.durationMs,
        };
        setTurns((prev) => [...prev, assistantTurn]);

        if (autoSpeak) {
          await speakText(data.winner.output, true);
        }
      } catch (err) {
        setStatusError(err instanceof Error ? err.message : 'Voice conversation failed.');
      } finally {
        setIsThinking(false);
      }
    },
    [
      autoSpeak,
      caseMetadata,
      evidenceItems,
      settings.aiProviders,
      speakText,
      stopAllSpeech,
      stopListening,
    ]
  );

  // Fallback audio recorder -> /api/voice/transcribe when browser lacks Web Speech API
  const startFallbackAudioRecorder = useCallback(async () => {
    try {
      setStatusError(null);
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      mediaChunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) mediaChunksRef.current.push(ev.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        setIsRecordingFallback(false);
        setIsListening(false);
        const blob = new Blob(mediaChunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        if (blob.size < 200) return;
        const reader = new FileReader();
        reader.onloadend = async () => {
          const result = String(reader.result || '');
          const base64 = result.includes(',') ? result.split(',')[1] : '';
          if (!base64) return;
          setIsThinking(true);
          try {
            const trRes = await fetch('/api/voice/transcribe', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                audioBase64: base64,
                mimeType: recorder.mimeType || 'audio/webm',
                language: voiceLangRef.current,
              }),
            });
            const trData = (await trRes.json()) as {
              status: string;
              transcript?: string;
              error?: string;
            };
            if (trData.status === 'ok' && trData.transcript) {
              setIsThinking(false);
              await sendSpokenMessage(trData.transcript);
            } else {
              setIsThinking(false);
              setStatusError(trData.error || 'Could not transcribe voice clip.');
            }
          } catch (err) {
            setIsThinking(false);
            setStatusError(err instanceof Error ? err.message : 'Transcription error.');
          }
        };
        reader.readAsDataURL(blob);
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecordingFallback(true);
      setIsListening(true);
    } catch {
      setStatusError(
        voiceLangRef.current === 'bn'
          ? 'মাইক্রোফোন অনুমতি পাওয়া যায়নি। ব্রাউজার সেটিংস থেকে Microphone Allow করুন।'
          : 'Microphone permission denied or unavailable. Please allow microphone access.'
      );
    }
  }, [sendSpokenMessage]);

  const startHybridListening = useCallback(() => {
    stopAllSpeech();
    setStatusError(null);

    const SpeechCtor = getSpeechRecognitionCtor();
    if (!SpeechCtor) {
      void startFallbackAudioRecorder();
      return;
    }

    try {
      const recognition = new SpeechCtor();
      recognition.lang =
        voiceLangRef.current === 'bn'
          ? 'bn-BD'
          : voiceLangRef.current === 'ar'
          ? 'ar-OM'
          : 'en-US';
      recognition.continuous = false;
      recognition.interimResults = true;

      let finalCaptured = '';

      recognition.onresult = (event) => {
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const chunk = event.results[i][0]?.transcript || '';
          if (event.results[i].isFinal) {
            finalCaptured += ` ${chunk}`;
          } else {
            interim += chunk;
          }
        }
        setInterimTranscript((finalCaptured + ' ' + interim).trim());
      };

      recognition.onerror = (event) => {
        setIsListening(false);
        setInterimTranscript('');
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setStatusError(
            voiceLangRef.current === 'bn'
              ? 'মাইক্রোফোন চালু করতে ব্রাউজারের Mic Permission দিন।'
              : 'Microphone access was blocked. Please allow microphone permission in your browser.'
          );
        } else if (event.error && event.error !== 'no-speech' && event.error !== 'aborted') {
          setStatusError(`Speech recognition error: ${event.error}`);
        }
      };

      recognition.onend = () => {
        recognitionRef.current = null;
        setIsListening(false);
        const textToSend = finalCaptured.trim();
        setInterimTranscript('');
        if (textToSend) {
          void sendSpokenMessage(textToSend);
        }
      };

      recognitionRef.current = recognition;
      setIsListening(true);
      setInterimTranscript('');
      recognition.start();
    } catch {
      void startFallbackAudioRecorder();
    }
  }, [sendSpokenMessage, startFallbackAudioRecorder, stopAllSpeech]);

  useEffect(() => {
    startListeningRef.current = startHybridListening;
  }, [startHybridListening]);

  // Gemini Live Native Audio WebSocket disconnect
  const disconnectGeminiLive = useCallback(() => {
    if (liveWsRef.current) {
      liveWsRef.current.close();
      liveWsRef.current = null;
    }
    if (liveStreamRef.current) {
      liveStreamRef.current.getTracks().forEach((t) => t.stop());
      liveStreamRef.current = null;
    }
    if (inputAudioCtxRef.current) {
      void inputAudioCtxRef.current.close();
      inputAudioCtxRef.current = null;
    }
    if (outputAudioCtxRef.current) {
      void outputAudioCtxRef.current.close();
      outputAudioCtxRef.current = null;
    }
    setLiveConnected(false);
    setLiveConnecting(false);
  }, []);

  // Gemini Live Native Audio WebSocket connect (16kHz PCM in / 24kHz PCM out)
  const connectGeminiLive = useCallback(async () => {
    disconnectGeminiLive();
    setStatusError(null);
    setLiveConnecting(true);

    try {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/api/voice/live?lang=${encodeURIComponent(
        voiceLang
      )}&persona=${encodeURIComponent(persona)}&voice=${encodeURIComponent(geminiVoiceName)}`;

      const ws = new WebSocket(wsUrl);
      liveWsRef.current = ws;

      const outCtx = new AudioContext({ sampleRate: 24000 });
      outputAudioCtxRef.current = outCtx;
      liveNextStartRef.current = outCtx.currentTime;

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      liveStreamRef.current = stream;
      const inCtx = new AudioContext({ sampleRate: 16000 });
      inputAudioCtxRef.current = inCtx;

      ws.onopen = () => {
        const source = inCtx.createMediaStreamSource(stream);
        const processor = inCtx.createScriptProcessor(4096, 1, 1);
        source.connect(processor);
        processor.connect(inCtx.destination);
        processor.onaudioprocess = (e) => {
          if (ws.readyState !== 1) return;
          const b64 = pcmFloat32ToBase64(e.inputBuffer.getChannelData(0));
          ws.send(JSON.stringify({ audio: b64 }));
        };
      };

      ws.onmessage = (event) => {
        const msg = JSON.parse(event.data) as {
          ready?: boolean;
          error?: string;
          audio?: string;
          interrupted?: boolean;
          inputTranscript?: string;
          outputTranscript?: string;
        };
        if (msg.ready) {
          setLiveConnecting(false);
          setLiveConnected(true);
        }
        if (msg.error) {
          setStatusError(msg.error);
          disconnectGeminiLive();
        }
        if (msg.inputTranscript) {
          setTurns((prev) => [
            ...prev,
            {
              id: `live-u-${Date.now()}`,
              role: 'user',
              text: msg.inputTranscript!,
              timestamp: new Date().toISOString(),
            },
          ]);
        }
        if (msg.outputTranscript) {
          setTurns((prev) => [
            ...prev,
            {
              id: `live-a-${Date.now()}`,
              role: 'assistant',
              text: msg.outputTranscript!,
              timestamp: new Date().toISOString(),
              providerLabel: 'Gemini Live Audio',
              model: 'gemini-4-live',
            },
          ]);
        }
        if (msg.audio && outputAudioCtxRef.current) {
          const ctx = outputAudioCtxRef.current;
          const floatSamples = base64PcmToFloat32(msg.audio);
          const buffer = ctx.createBuffer(1, floatSamples.length, 24000);
          buffer.getChannelData(0).set(floatSamples);
          const srcNode = ctx.createBufferSource();
          srcNode.buffer = buffer;
          srcNode.connect(ctx.destination);
          const startAt = Math.max(ctx.currentTime, liveNextStartRef.current);
          srcNode.start(startAt);
          liveNextStartRef.current = startAt + buffer.duration;
        }
        if (msg.interrupted && outputAudioCtxRef.current) {
          liveNextStartRef.current = outputAudioCtxRef.current.currentTime;
        }
      };

      ws.onerror = () => {
        setStatusError('Could not connect Gemini Live audio WebSocket.');
        disconnectGeminiLive();
      };
      ws.onclose = () => {
        setLiveConnected(false);
        setLiveConnecting(false);
      };
    } catch (err) {
      setStatusError(err instanceof Error ? err.message : 'Microphone or Live Audio failed.');
      disconnectGeminiLive();
    }
  }, [disconnectGeminiLive, geminiVoiceName, persona, voiceLang]);

  useEffect(() => {
    return () => {
      stopListening();
      stopAllSpeech();
      disconnectGeminiLive();
    };
  }, [disconnectGeminiLive, stopAllSpeech, stopListening]);

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const handleDownloadTranscript = () => {
    const content = turns
      .map(
        (t) =>
          `[${new Date(t.timestamp).toLocaleTimeString()}] ${
            t.role === 'user' ? 'WORKER' : t.providerLabel || 'AI'
          }:\n${t.text}\n`
      )
      .join('\n---\n\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Voice_Conversation_Transcript_${caseMetadata.civilId}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const quickVoicePrompts = useMemo(() => {
    if (voiceLang === 'bn') {
      return [
        'বিচারকের সামনে হুরুপ (DCA-20260802114) বাতিলের মূল ২ মিনিটের বক্তব্য কীভাবে বলব?',
        'আমার আসল বেতন ২৫০ রিয়াল ছিল কিন্তু চুক্তিতে ৬০ রিয়াল—আদালতে এটি কীভাবে প্রমাণ করব?',
        'কোম্পানি ৫৫০ রিয়াল শর্টেজের মিথ্যা অভিযোগ দিয়েছে—আমি বাংলায় কী জবাব দেব?',
        'পাসপোর্ট A16392355 আটকে রেখেছে—এই বিষয়ে আরবিতে বিচারককে কী বলব?',
      ];
    }
    if (voiceLang === 'ar') {
      return [
        'تدرّب معي على سؤال القاضي حول أسبقية الشكوى REF2603150080 قبل بلاغ ترك العمل.',
        'كيف أشرح للقاضي الفرق بين راتب البنك 250 ر.ع والعقد الصوري 60 ر.ع؟',
        'رد صوتياً على ادعاء الشركة بوجود عجز مالي في فرع بركاء.',
        'ما العبارة المناسبة لطلب تسليم جواز السفر ونقل الكفالة فوراً؟',
      ];
    }
    return [
      'Coach me aloud on answering the Judge about Huroob DCA-20260802114 vs March 15 complaint.',
      'How do I verbally explain the 250 OMR WPS wage versus the sham 60 OMR contract?',
      'Simulate a 1-question cross-examination on the Barka branch shortage allegation.',
      'Translate into formal Omani Arabic: Please cancel my absconding report and return my passport.',
    ];
  }, [voiceLang]);

  return (
    <div className="space-y-6">
      {/* Studio Header Card */}
      <div className="bg-stone-900 text-white rounded-2xl border border-stone-800 p-6 shadow-md space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-xl bg-amber-600/20 border border-amber-500/40 text-amber-400 flex items-center justify-center shrink-0">
              <Headphones className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold font-arabic-calligraphy text-white">
                {lang === 'bn'
                  ? 'লাইভ AI ভয়েস কথোপকথন ও আদালত শুনানি সিমুলেটর'
                  : lang === 'ar'
                  ? 'المحادثة الصوتية الحية بالذكاء الاصطناعي ومحاكي المحكمة'
                  : 'Live AI Voices Conversation & Courtroom Simulator'}
              </h2>
              <p className="text-xs text-stone-300 mt-0.5 max-w-3xl">
                {lang === 'bn'
                  ? 'বাংলা, আরবি বা ইংরেজিতে মাইক্রোফোনে কথা বলুন। AI আপনার মামলার সব প্রমাণ (WPS, হুরুপ, ৬০ রিয়াল চুক্তি) জেনে সরাসরি কণ্ঠে উত্তর দেবে এবং আদালতের শুনানির অনুশীলন করাবে।'
                  : lang === 'ar'
                  ? 'تحدث بالصوت مع المستشار القانوني أو محاكي القاضي أو المترجم الفوري بالاعتماد على بيانات الدعوى 1005/1215/2026 وقانون العمل 53/2023.'
                  : 'Have natural two-way voice conversations in Bangla, Arabic, or English with your Legal Advisor, Barka Judge Simulator, or Interpreter.'}
              </p>
            </div>
          </div>

          {/* Engine Mode Selector */}
          <div className="flex items-center gap-1.5 bg-stone-800 p-1 rounded-xl border border-stone-700 text-xs">
            <button
              onClick={() => {
                disconnectGeminiLive();
                setEngineMode('hybrid');
              }}
              className={`px-3 py-1.5 rounded-lg font-bold transition-colors ${
                engineMode === 'hybrid'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-stone-300 hover:text-white'
              }`}
            >
              {lang === 'bn' ? 'হ্যান্ডস-ফ্রি AI ভয়েস (Active)' : 'Hands-Free AI Voice'}
            </button>
            <button
              onClick={() => {
                stopListening();
                stopAllSpeech();
                setEngineMode('gemini-live');
              }}
              className={`px-3 py-1.5 rounded-lg font-bold transition-colors ${
                engineMode === 'gemini-live'
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'text-stone-300 hover:text-white'
              }`}
            >
              {lang === 'bn' ? 'Gemini Live অডিও (WS)' : 'Gemini Live Audio (WS)'}
            </button>
          </div>
        </div>

        {/* Persona Selection Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {PERSONA_LIST.map((p) => {
            const active = persona === p.id;
            return (
              <button
                key={p.id}
                onClick={() => setPersona(p.id)}
                className={`text-left p-3.5 rounded-xl border transition-all space-y-1 ${
                  active
                    ? 'bg-amber-600/20 border-amber-400 text-white shadow-sm'
                    : 'bg-stone-800/70 border-stone-700 text-stone-300 hover:border-stone-500'
                }`}
              >
                <div className="font-bold text-xs flex items-center justify-between gap-2">
                  <span>
                    {lang === 'bn' ? p.labelBn : lang === 'ar' ? p.labelAr : p.labelEn}
                  </span>
                  {active && <Radio className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
                </div>
                <p className="text-[11px] text-stone-400 leading-relaxed">
                  {lang === 'bn' ? p.descBn : lang === 'ar' ? p.descAr : p.descEn}
                </p>
              </button>
            );
          })}
        </div>

        {/* Audio & Language Controls Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-stone-800 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-1.5">
              <span className="text-stone-400 font-semibold">
                {lang === 'bn' ? 'কথা ও শোনার ভাষা:' : 'Voice Language:'}
              </span>
              <select
                value={voiceLang}
                onChange={(e) => setVoiceLang(e.target.value as Language)}
                className="px-2.5 py-1.5 rounded-lg bg-stone-800 border border-stone-700 text-white font-semibold"
              >
                <option value="bn">বাংলা (Bangla)</option>
                <option value="ar">العربية (Arabic)</option>
                <option value="en">English</option>
              </select>
            </label>

            {engineMode === 'hybrid' && (
              <>
                <label className="inline-flex items-center gap-1.5 cursor-pointer bg-stone-800/90 px-2.5 py-1.5 rounded-lg border border-stone-700">
                  <input
                    type="checkbox"
                    checked={handsFree}
                    onChange={(e) => setHandsFree(e.target.checked)}
                    className="accent-emerald-500"
                  />
                  <span>
                    {lang === 'bn' ? 'হ্যান্ডস-ফ্রি একটানা কথা' : 'Hands-Free Loop'}
                  </span>
                </label>

                <label className="inline-flex items-center gap-1.5 cursor-pointer bg-stone-800/90 px-2.5 py-1.5 rounded-lg border border-stone-700">
                  <input
                    type="checkbox"
                    checked={autoSpeak}
                    onChange={(e) => setAutoSpeak(e.target.checked)}
                    className="accent-amber-500"
                  />
                  <span>{lang === 'bn' ? 'উত্তর মুখে পড়ে শোনান' : 'Auto-Speak Replies'}</span>
                </label>

                <label className="inline-flex items-center gap-1.5">
                  <span className="text-stone-400">
                    {lang === 'bn' ? 'গতি:' : 'Speed:'}
                  </span>
                  <select
                    value={speechRate}
                    onChange={(e) => setSpeechRate(Number(e.target.value))}
                    className="px-2 py-1.5 rounded-lg bg-stone-800 border border-stone-700 text-white font-mono"
                  >
                    <option value={0.8}>0.8x</option>
                    <option value={0.9}>0.9x</option>
                    <option value={1.0}>1.0x</option>
                    <option value={1.15}>1.15x</option>
                    <option value={1.3}>1.3x</option>
                  </select>
                </label>

                {filteredVoices.length > 0 && (
                  <select
                    value={selectedBrowserVoiceURI}
                    onChange={(e) => setSelectedBrowserVoiceURI(e.target.value)}
                    className="max-w-[190px] px-2.5 py-1.5 rounded-lg bg-stone-800 border border-stone-700 text-stone-200 text-[11px]"
                    title="Select Browser Voice"
                  >
                    <option value="">
                      {lang === 'bn' ? 'ডিফল্ট কণ্ঠস্বর (Auto)' : 'Auto Voice'}
                    </option>
                    {filteredVoices.map((v) => (
                      <option key={v.voiceURI} value={v.voiceURI}>
                        {v.name} ({v.lang})
                      </option>
                    ))}
                  </select>
                )}
              </>
            )}

            {engineMode === 'gemini-live' && (
              <label className="inline-flex items-center gap-1.5">
                <span className="text-stone-400">Gemini Voice:</span>
                <select
                  value={geminiVoiceName}
                  onChange={(e) => setGeminiVoiceName(e.target.value)}
                  className="px-2.5 py-1.5 rounded-lg bg-stone-800 border border-stone-700 text-white"
                >
                  {['Zephyr', 'Kore', 'Puck', 'Charon', 'Fenrir'].map((v) => (
                    <option key={v} value={v}>
                      {v}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>

          <div className="flex items-center gap-2">
            {isSpeaking && (
              <button
                onClick={stopAllSpeech}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold"
              >
                <VolumeX className="w-3.5 h-3.5" />
                <span>{lang === 'bn' ? 'কথা থামান' : 'Stop Voice'}</span>
              </button>
            )}
            <button
              onClick={handleDownloadTranscript}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 border border-stone-700 text-stone-200"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{lang === 'bn' ? 'ট্রান্সক্রিপ্ট' : 'Transcript'}</span>
            </button>
            <button
              onClick={() => setTurns([])}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-stone-800 hover:bg-rose-900 border border-stone-700 text-stone-200"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{lang === 'bn' ? 'মুছুন' : 'Clear'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Stage: Big Mic Trigger + Conversation Stream */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Voice Mic Controller & Quick Prompts (4 cols) */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-stone-200 p-5 shadow-sm space-y-5">
          <div className="flex flex-col items-center text-center space-y-3 py-2">
            {engineMode === 'hybrid' ? (
              <button
                onClick={() => {
                  if (isListening) {
                    stopListening();
                  } else {
                    startHybridListening();
                  }
                }}
                disabled={isThinking}
                className={`relative w-28 h-28 rounded-full flex flex-col items-center justify-center gap-1 font-bold text-xs shadow-lg transition-all ${
                  isListening
                    ? 'bg-rose-600 text-white ring-8 ring-rose-200 animate-pulse'
                    : isThinking
                    ? 'bg-stone-200 text-stone-500 cursor-wait'
                    : 'bg-[#0c2340] hover:bg-[#173a66] text-white ring-4 ring-amber-200/70'
                }`}
              >
                {isThinking ? (
                  <Loader2 className="w-8 h-8 animate-spin text-[#c6a44b]" />
                ) : isListening ? (
                  <MicOff className="w-8 h-8" />
                ) : (
                  <Mic className="w-8 h-8 text-[#c6a44b]" />
                )}
                <span>
                  {isThinking
                    ? lang === 'bn'
                      ? 'ভাবছে...'
                      : 'Thinking...'
                    : isListening
                    ? isRecordingFallback
                      ? lang === 'bn'
                        ? 'থামান ও পাঠান'
                        : 'Stop & Send'
                      : lang === 'bn'
                      ? 'শুনছে...'
                      : 'Listening...'
                    : lang === 'bn'
                    ? 'কথা বলুন'
                    : 'Tap to Speak'}
                </span>
              </button>
            ) : (
              <button
                onClick={() => {
                  if (liveConnected || liveConnecting) {
                    disconnectGeminiLive();
                  } else {
                    void connectGeminiLive();
                  }
                }}
                className={`relative w-28 h-28 rounded-full flex flex-col items-center justify-center gap-1 font-bold text-xs shadow-lg transition-all ${
                  liveConnected
                    ? 'bg-emerald-600 text-white ring-8 ring-emerald-200 animate-pulse'
                    : liveConnecting
                    ? 'bg-amber-500 text-white'
                    : 'bg-[#0c2340] hover:bg-[#173a66] text-white ring-4 ring-amber-200/70'
                }`}
              >
                {liveConnecting ? (
                  <Loader2 className="w-8 h-8 animate-spin" />
                ) : liveConnected ? (
                  <MicOff className="w-8 h-8" />
                ) : (
                  <Radio className="w-8 h-8 text-[#c6a44b]" />
                )}
                <span>
                  {liveConnected
                    ? lang === 'bn'
                      ? 'Live কল শেষ'
                      : 'End Live Call'
                    : liveConnecting
                    ? 'Connecting...'
                    : lang === 'bn'
                    ? 'Gemini Live কল'
                    : 'Start Live Call'}
                </span>
              </button>
            )}

            <div className="text-xs text-stone-600">
              {isSpeaking ? (
                <span className="inline-flex items-center gap-1.5 text-emerald-700 font-bold">
                  <Volume2 className="w-4 h-4 animate-bounce" />
                  <span>{lang === 'bn' ? 'AI কথা বলছে...' : 'AI is speaking aloud...'}</span>
                </span>
              ) : interimTranscript ? (
                <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-stone-900 font-medium text-xs">
                  &ldquo;{interimTranscript}&rdquo;
                </div>
              ) : (
                <span>
                  {lang === 'bn'
                    ? 'মাইকে চাপ দিয়ে স্বাভাবিকভাবে কথা বলুন'
                    : 'Tap the microphone and speak naturally'}
                </span>
              )}
            </div>
          </div>

          {statusError && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-900 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{statusError}</span>
            </div>
          )}

          {/* One-Tap Voice Starters */}
          <div className="space-y-2 pt-3 border-t border-stone-200">
            <div className="text-xs font-bold text-stone-800 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span>
                {lang === 'bn'
                  ? 'এক ক্লিকে ভয়েস প্রশ্ন শুরু করুন:'
                  : lang === 'ar'
                  ? 'أسئلة صوتية سريعة للتدريب:'
                  : 'Quick Spoken Conversation Starters:'}
              </span>
            </div>
            <div className="space-y-1.5">
              {quickVoicePrompts.map((q, idx) => (
                <button
                  key={idx}
                  disabled={isThinking}
                  onClick={() => void sendSpokenMessage(q)}
                  className="w-full text-left px-3 py-2 rounded-lg bg-stone-50 hover:bg-amber-50 border border-stone-200 hover:border-amber-300 text-[11px] font-medium text-stone-800 transition-colors leading-relaxed"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Live Conversation Stream + Text Composer (8 cols) */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-stone-200 shadow-sm flex flex-col h-[620px]">
          <div className="px-5 py-3.5 border-b border-stone-200 flex items-center justify-between bg-stone-50/70 rounded-t-2xl">
            <div className="flex items-center gap-2 text-xs font-bold text-stone-900">
              <MessageSquare className="w-4 h-4 text-[#0c2340]" />
              <span>
                {lang === 'bn'
                  ? `কথোপকথনের লাইভ ট্রান্সক্রিপ্ট (${turns.length})`
                  : `Live Voice Conversation Transcript (${turns.length})`}
              </span>
            </div>
            <span className="text-[11px] font-mono text-stone-500">
              {caseMetadata.sjcCaseNo} · RD 53/2023
            </span>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {turns.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-stone-400">
                {lang === 'bn'
                  ? 'কথোপকথন শুরু করতে বাম পাশের মাইক্রোফোন চাপুন বা নিচে লিখুন।'
                  : 'Tap the microphone or type below to start speaking.'}
              </div>
            ) : (
              turns.map((turn) => {
                const isUser = turn.role === 'user';
                return (
                  <div
                    key={turn.id}
                    className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[90%] rounded-2xl px-4 py-3 text-xs leading-relaxed shadow-sm ${
                        isUser
                          ? 'bg-[#0c2340] text-white'
                          : 'bg-stone-50 border border-stone-200 text-stone-900'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3 mb-1 text-[10px] opacity-75 font-mono">
                        <span>
                          {isUser
                            ? lang === 'bn'
                              ? 'আপনি (মাইক্রোফোন)'
                              : 'You'
                            : turn.providerLabel || 'Voice AI'}
                          {turn.model ? ` · ${turn.model}` : ''}
                          {turn.durationMs ? ` · ${turn.durationMs}ms` : ''}
                        </span>
                        <span>{new Date(turn.timestamp).toLocaleTimeString()}</span>
                      </div>

                      <p dir="auto" className="whitespace-pre-wrap break-words text-[13px]">
                        {turn.text}
                      </p>

                      {!isUser && (
                        <div className="flex flex-wrap items-center gap-1.5 mt-3 pt-2 border-t border-stone-200/80 text-[11px]">
                          <button
                            onClick={() => void speakText(turn.text, false)}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded bg-amber-600 hover:bg-amber-500 text-white font-semibold"
                          >
                            <Volume2 className="w-3 h-3" />
                            <span>{lang === 'bn' ? 'শুনুন' : 'Speak'}</span>
                          </button>
                          <button
                            onClick={() => handleCopy(turn.id, turn.text)}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded bg-white border border-stone-300 hover:bg-stone-100 font-semibold"
                          >
                            {copiedId === turn.id ? (
                              <Check className="w-3 h-3 text-emerald-600" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                            <span>{lang === 'bn' ? 'কপি' : 'Copy'}</span>
                          </button>
                          <button
                            onClick={() =>
                              onAddResearch(
                                `Voice Session Note (${persona})`,
                                'RD 53/2023 · Voice Consultation',
                                turn.text,
                                turn.providerLabel || 'Voice AI'
                              )
                            }
                            className="inline-flex items-center gap-1 px-2 py-1 rounded bg-emerald-700 hover:bg-emerald-600 text-white font-semibold"
                          >
                            <BookOpen className="w-3 h-3" />
                            <span>{lang === 'bn' ? 'গবেষণায় সেভ' : 'Save Research'}</span>
                          </button>
                          <button
                            onClick={() => onAppendToPetition(turn.text)}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded bg-stone-900 hover:bg-stone-800 text-white font-semibold"
                          >
                            <Scale className="w-3 h-3 text-amber-400" />
                            <span>{lang === 'bn' ? 'পিটিশনে যোগ' : 'Add to Petition'}</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
            <div ref={scrollAnchorRef} />
          </div>

          {/* Optional Text Input for Noisy Environments */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendSpokenMessage(draftInput);
            }}
            className="p-3.5 border-t border-stone-200 bg-stone-50 rounded-b-2xl flex items-center gap-2"
          >
            <input
              type="text"
              value={draftInput}
              onChange={(e) => setDraftInput(e.target.value)}
              dir="auto"
              placeholder={
                lang === 'bn'
                  ? 'চাইলে এখানে লিখেও ভয়েস উত্তর শুনতে পারেন...'
                  : 'Or type a message to hear a spoken voice response...'
              }
              className="flex-1 px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white text-xs"
            />
            <button
              type="submit"
              disabled={isThinking || !draftInput.trim()}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0c2340] hover:bg-[#173a66] text-white text-xs font-bold disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5 text-[#c6a44b]" />
              <span>{lang === 'bn' ? 'পাঠান' : 'Send'}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
