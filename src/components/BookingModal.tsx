import { useState } from 'react';
import { X, Plane, Building2, Car, Copy, Check, Navigation } from 'lucide-react';
import { buildAmapMarkerUrl, TRIP_META } from '../data/yantaiTripData';

interface BookingModalProps {
  open: boolean;
  onClose: () => void;
  onCopyAddress: (text: string, label: string) => void;
  onOpenHotelCard: () => void;
}

export function BookingModal({ open, onClose, onCopyAddress, onOpenHotelCard }: BookingModalProps) {
  const [copied, setCopied] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  if (!open) return null;

  const handleCopyHotel = () => {
    onCopyAddress(`${TRIP_META.hotel.nameZh} (${TRIP_META.hotel.addressZh})`, '호텔 주소');
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg max-h-[90vh] bg-white rounded-t-3xl sm:rounded-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-[#E6E2DA] flex items-center justify-between gap-3">
          <div>
            <h2 id="booking-modal-title" className="text-base font-bold text-[#1D1B18]">
              확정 항공 · 호텔 · 디디 6인승 안내
            </h2>
            <p className="text-xs text-[#5E5A54] mt-0.5 tabular-nums">
              {TRIP_META.dateRange} · {TRIP_META.travelers}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#5E5A54] hover:bg-[#F1EFEA] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-5">
          {/* Flights */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#1F4E5F]">
              <Plane className="w-4 h-4" />
              <span>발권 완료 항공편 (중국동방항공)</span>
            </div>

            <div className="bg-[#F8F7F4] rounded-2xl p-4 space-y-3 tabular-nums">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-xs text-[#5E5A54]">가는 편 · {TRIP_META.outbound.date}</div>
                  <div className="text-sm font-bold text-[#1D1B18] mt-0.5">{TRIP_META.outbound.route}</div>
                  <div className="text-xs text-[#5E5A54] mt-0.5">{TRIP_META.outbound.flightNo} · {TRIP_META.outbound.duration}</div>
                </div>
                <div className="text-sm font-bold text-[#8B2635] whitespace-nowrap">{TRIP_META.outbound.time}</div>
              </div>

              <div className="border-t border-[#E6E2DA] pt-3 flex items-start justify-between gap-2">
                <div>
                  <div className="text-xs text-[#5E5A54]">오는 편 · {TRIP_META.inbound.date}</div>
                  <div className="text-sm font-bold text-[#1D1B18] mt-0.5">{TRIP_META.inbound.route}</div>
                  <div className="text-xs text-[#5E5A54] mt-0.5">{TRIP_META.inbound.flightNo} · {TRIP_META.inbound.duration}</div>
                </div>
                <div className="text-sm font-bold text-[#1F4E5F] whitespace-nowrap">{TRIP_META.inbound.time}</div>
              </div>
            </div>
          </div>

          {/* Hotel */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#1F4E5F]">
              <Building2 className="w-4 h-4" />
              <span>확정 숙소 (4박 · 객실 2개)</span>
            </div>

            <div className="bg-[#F8F7F4] rounded-2xl p-4 space-y-2">
              <div className="text-sm font-bold text-[#1D1B18]">{TRIP_META.hotel.nameKo}</div>
              <div className="text-xs text-[#5E5A54]">{TRIP_META.hotel.nameEn}</div>
              <div className="pt-1 text-sm font-semibold text-[#8B2635]">
                {TRIP_META.hotel.nameZh}
              </div>
              <div className="text-xs text-[#1D1B18]">{TRIP_META.hotel.addressZh}</div>
              <div className="text-xs text-[#5E5A54] pt-1">{TRIP_META.hotel.roomInfo}</div>

              <div className="pt-2 grid grid-cols-2 gap-2">
                <a
                  href={buildAmapMarkerUrl(TRIP_META.hotel.coord, TRIP_META.hotel.nameZh)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] px-3 rounded-xl bg-[#1F4E5F] hover:bg-[#173C49] text-white text-xs font-semibold flex items-center justify-center gap-1.5"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>고덕 지도 열기</span>
                </a>
                <button
                  type="button"
                  onClick={handleCopyHotel}
                  className="min-h-[44px] px-3 rounded-xl bg-white border border-[#E6E2DA] text-[#1D1B18] text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-[#1F4E5F]" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? '복사 완료' : '중국어 주소복사'}</span>
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenHotelCard();
                }}
                className="w-full min-h-[44px] px-3 rounded-xl bg-[#8B2635] hover:bg-[#731E2B] text-white text-xs font-semibold cursor-pointer"
              >
                기사님께 보여줄 숙소 큰글씨 카드 열기
              </button>
            </div>
          </div>

          {/* Didi 6-seater */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#1F4E5F]">
              <Car className="w-4 h-4" />
              <span>5인 가족 디디(DiDi) 6인승 호출 팁</span>
            </div>
            <div className="bg-[#F8F7F4] rounded-2xl p-4 text-xs leading-relaxed text-[#3B3833] space-y-1.5">
              <p>
                <span className="font-semibold text-[#1D1B18]">시내 이동: </span>
                알리페이 내 DiDi 미니앱 실행 → 차량 등급에서 <strong className="text-[#8B2635]">六座商务(6인승 비즈니스)</strong> 선택. {TRIP_META.didiGuide.avgCityFare}.
              </p>
              <p>
                <span className="font-semibold text-[#1D1B18]">공항 이동: </span>
                {TRIP_META.didiGuide.airportNote}
              </p>
            </div>
          </div>

          {/* Original attached reservation screenshot */}
          {!imgFailed && (
            <div className="space-y-2">
              <div className="text-xs font-semibold text-[#5E5A54]">첨부하신 원본 예약 내역</div>
              <div className="rounded-2xl overflow-hidden border border-[#E6E2DA] bg-[#F8F7F4]">
                <img
                  src={TRIP_META.voucherImageUrl}
                  alt="항공 및 호텔 발권 완료 예약 내역"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-auto block"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
