import { useState } from 'react';
import { X, Navigation, Compass, Copy, Check, MessageSquareText, Car, CheckCircle2 } from 'lucide-react';
import {
  buildAmapMarkerUrl,
  buildAmapNavUrl,
  type ScheduleStop,
} from '../data/yantaiTripData';

interface PlaceDetailSheetProps {
  stop: ScheduleStop | null;
  prevStop?: ScheduleStop;
  isVisited: boolean;
  onToggleVisited: (stopId: string) => void;
  onClose: () => void;
  onCopyAddress: (text: string, label: string) => void;
  onOpenChineseCard: (cardId: string) => void;
}

export function PlaceDetailSheet({
  stop,
  prevStop,
  isVisited,
  onToggleVisited,
  onClose,
  onCopyAddress,
  onOpenChineseCard,
}: PlaceDetailSheetProps) {
  const [copied, setCopied] = useState(false);

  if (!stop) return null;

  const handleCopy = () => {
    onCopyAddress(`${stop.titleZh} (${stop.addressZh})`, stop.titleKo);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="place-sheet-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg max-h-[88vh] bg-white rounded-t-3xl sm:rounded-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile grab handle */}
        <div className="sm:hidden pt-3 pb-1 flex justify-center">
          <div className="w-10 h-1.5 rounded-full bg-[#D7D2C8]" aria-hidden="true" />
        </div>

        <div className="px-5 pt-3 pb-4 border-b border-[#E6E2DA] flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="text-xs text-[#5E5A54] tabular-nums">
              <span className="font-semibold text-[#8B2635]">{stop.time}</span>
              <span className="mx-1.5" aria-hidden="true">·</span>
              <span>{stop.categoryLabel}</span>
              <span className="mx-1.5" aria-hidden="true">·</span>
              <span className="text-[#1F4E5F] font-medium">{stop.isIndoor ? '실내 중심' : '실외'}</span>
            </div>
            <h2 id="place-sheet-title" className="text-lg font-bold text-[#1D1B18] mt-1">
              {stop.titleKo}
            </h2>
            <p className="text-xs text-[#5E5A54] mt-0.5 break-all">
              {stop.titleZh} · {stop.addressZh}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="상세 닫기"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#5E5A54] hover:bg-[#F1EFEA] shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          <p className="text-sm leading-relaxed text-[#2C2925]">{stop.summary}</p>

          <div className="bg-[#F8F7F4] rounded-2xl p-4 space-y-2">
            <div className="text-xs font-semibold text-[#8B2635]">80세 장모님 효도 배려 팁</div>
            <p className="text-sm leading-relaxed text-[#2C2925]">{stop.seniorTip}</p>
            <div className="text-xs text-[#5E5A54] pt-1">실내 환경: {stop.indoorNote}</div>
          </div>

          {stop.didiFromPrev && (
            <div className="bg-[#F8F7F4] rounded-2xl p-4 space-y-1.5 tabular-nums">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1F4E5F]">
                <Car className="w-4 h-4" />
                <span>이전 장소에서 디디(DiDi) 6인승 이동</span>
              </div>
              <div className="text-sm font-semibold text-[#1D1B18]">
                {stop.didiFromPrev.duration} · {stop.didiFromPrev.distance} · {stop.didiFromPrev.fareCny}
              </div>
              <div className="text-xs text-[#5E5A54]">{stop.didiFromPrev.vehicleNote}</div>
            </div>
          )}

          {stop.mustEatOrBuy && stop.mustEatOrBuy.length > 0 && (
            <div className="space-y-2">
              <div className="text-xs font-semibold text-[#5E5A54]">이곳에서 꼭 즐길 먹거리 · 쇼핑</div>
              <ul className="space-y-1.5 text-sm text-[#1D1B18]">
                {stop.mustEatOrBuy.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="text-[#8B2635] font-bold" aria-hidden="true">·</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Fixed Action Footer */}
        <div className="p-4 border-t border-[#E6E2DA] bg-white space-y-2 pb-safe">
          <div className="grid grid-cols-2 gap-2">
            <a
              href={buildAmapNavUrl(stop.coord, stop.titleZh, prevStop?.coord, prevStop?.titleZh)}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[46px] px-3 rounded-xl bg-[#8B2635] hover:bg-[#731E2B] text-white text-xs font-semibold flex items-center justify-center gap-1.5"
            >
              <Navigation className="w-4 h-4 shrink-0" />
              <span>고덕지도 길찾기</span>
            </a>
            <a
              href={buildAmapMarkerUrl(stop.coord, stop.titleZh)}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[46px] px-3 rounded-xl bg-[#1F4E5F] hover:bg-[#173C49] text-white text-xs font-semibold flex items-center justify-center gap-1.5"
            >
              <Compass className="w-4 h-4 shrink-0" />
              <span>고덕 위치보기</span>
            </a>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="min-h-[44px] px-2 rounded-xl bg-[#F1EFEA] hover:bg-[#E6E2DA] text-[#1D1B18] text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#1F4E5F]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? '복사됨' : '주소복사'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenChineseCard(stop.linkedCardId ?? 'card-hotel');
              }}
              className="min-h-[44px] px-2 rounded-xl bg-[#F1EFEA] hover:bg-[#E6E2DA] text-[#1D1B18] text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer"
            >
              <MessageSquareText className="w-3.5 h-3.5" />
              <span>큰글씨 카드</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleVisited(stop.id)}
              className={`min-h-[44px] px-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                isVisited
                  ? 'bg-[#1F4E5F]/12 text-[#1F4E5F]'
                  : 'bg-[#F1EFEA] hover:bg-[#E6E2DA] text-[#1D1B18]'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{isVisited ? '방문 완료' : '완료 체크'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
