import { useState } from 'react';
import { X, Volume2, Copy, Check } from 'lucide-react';
import type { ChineseCard } from '../data/yantaiTripData';

interface ChineseCardModalProps {
  card: ChineseCard | null;
  onClose: () => void;
  onCopy: (text: string, label: string) => void;
}

export function ChineseCardModal({ card, onClose, onCopy }: ChineseCardModalProps) {
  const [copied, setCopied] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  if (!card) return null;

  const fullText = card.zhSub ? `${card.zhMain}\n${card.zhSub}` : card.zhMain;

  const handleCopy = () => {
    onCopy(fullText, card.titleKo);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  const handleSpeak = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(
        card.zhSub ? `${card.zhMain}。${card.zhSub}` : card.zhMain
      );
      utter.lang = 'zh-CN';
      utter.rate = 0.88;
      utter.onstart = () => setSpeaking(true);
      utter.onend = () => setSpeaking(false);
      utter.onerror = () => setSpeaking(false);
      window.speechSynthesis.speak(utter);
    } catch {
      setSpeaking(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#141311] text-white flex flex-col justify-between p-5 sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cn-modal-title"
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-4">
        <div className="text-sm text-white/75">
          <span>{card.groupLabel}</span>
          <span className="mx-2" aria-hidden="true">·</span>
          <span id="cn-modal-title" className="text-white font-semibold">{card.titleKo}</span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="전체 화면 닫기"
          className="min-w-[48px] min-h-[48px] rounded-xl bg-white/12 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
        >
          <X className="w-6 h-6" />
        </button>
      </div>

      {/* Giant High-Contrast Chinese Display */}
      <div className="my-auto py-8 max-w-3xl mx-auto w-full text-center space-y-6">
        <div className="text-xs tracking-wide text-white/60">
          택시 기사님 · 식당 직원분께 이 화면을 바로 보여주세요
        </div>

        <div className="text-4xl sm:text-6xl font-bold leading-snug tracking-tight text-white break-keep">
          {card.zhMain}
        </div>

        {card.zhSub && (
          <div className="text-xl sm:text-3xl font-medium leading-relaxed text-[#F5D9AE] break-keep">
            {card.zhSub}
          </div>
        )}

        <div className="pt-4 border-t border-white/15 space-y-1.5 text-sm sm:text-base text-white/80">
          <div className="font-medium text-white/95">{card.meaningKo}</div>
          <div className="text-white/65">읽는 법: {card.pinyinKo}</div>
          {card.tip && <div className="text-xs text-[#F5D9AE] pt-1">{card.tip}</div>}
        </div>
      </div>

      {/* Bottom Action Bar */}
      <div className="max-w-xl mx-auto w-full grid grid-cols-2 gap-3 pb-safe">
        <button
          type="button"
          onClick={handleSpeak}
          className="min-h-[52px] px-4 rounded-xl bg-[#8B2635] hover:bg-[#A02D3E] text-white font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
        >
          <Volume2 className="w-5 h-5" />
          <span>{speaking ? '중국어 재생 중…' : '중국어 음성 듣기'}</span>
        </button>

        <button
          type="button"
          onClick={handleCopy}
          className="min-h-[52px] px-4 rounded-xl bg-white text-[#1D1B18] hover:bg-[#F1EFEA] font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
        >
          {copied ? <Check className="w-5 h-5 text-[#1F4E5F]" /> : <Copy className="w-5 h-5" />}
          <span>{copied ? '중국어 복사 완료' : '중국어 복사하기'}</span>
        </button>
      </div>
    </div>
  );
}
