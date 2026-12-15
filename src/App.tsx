import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CalendarDays,
  Map as MapIcon,
  UtensilsCrossed,
  MessageSquareText,
  Download,
  Plane,
  Car,
  Navigation,
  Copy,
  CheckCircle2,
  Circle,
  ChevronRight,
  Maximize2,
  Building2,
} from 'lucide-react';
import {
  buildAmapNavUrl,
  CHINESE_CARDS,
  GUIDE_PLACES,
  ITINERARY_DAYS,
  TRIP_META,
  type ChineseCard,
  type GuidePlace,
  type ScheduleStop,
} from './data/yantaiTripData';
import { useYantaiWeather } from './hooks/useYantaiWeather';
import { WeatherStrip } from './components/WeatherStrip';
import { RouteMap } from './components/RouteMap';
import { PlaceDetailSheet } from './components/PlaceDetailSheet';
import { ChineseCardModal } from './components/ChineseCardModal';
import { BookingModal } from './components/BookingModal';
import { downloadStandaloneHtmlFile } from './utils/exportStandaloneHtml';

type ActiveTab = 'schedule' | 'map' | 'guide' | 'cards';
type GuideFilter = 'all' | GuidePlace['category'];
type CardFilter = 'all' | ChineseCard['group'];

const VISITED_STORAGE_KEY = 'yantai_hyodo_visited_v1';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('schedule');
  const [selectedDay, setSelectedDay] = useState<number>(1);
  const [guideFilter, setGuideFilter] = useState<GuideFilter>('all');
  const [cardFilter, setCardFilter] = useState<CardFilter>('all');

  const [activeStopContext, setActiveStopContext] = useState<{
    stop: ScheduleStop;
    prevStop?: ScheduleStop;
  } | null>(null);
  const [mapSelectedStopId, setMapSelectedStopId] = useState<string | null>(null);
  const [fullscreenCardId, setFullscreenCardId] = useState<string | null>(null);
  const [bookingModalOpen, setBookingModalOpen] = useState<boolean>(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const [visitedIds, setVisitedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(VISITED_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });

  const { weather, loading: weatherLoading, errorMsg: weatherError, refresh: refreshWeather } =
    useYantaiWeather();

  const currentDayPlan = useMemo(
    () => ITINERARY_DAYS.find((d) => d.day === selectedDay) ?? ITINERARY_DAYS[0],
    [selectedDay]
  );

  const fullscreenCard = useMemo(
    () => CHINESE_CARDS.find((c) => c.id === fullscreenCardId) ?? null,
    [fullscreenCardId]
  );

  const filteredGuides = useMemo(
    () =>
      guideFilter === 'all'
        ? GUIDE_PLACES
        : GUIDE_PLACES.filter((g) => g.category === guideFilter),
    [guideFilter]
  );

  const filteredCards = useMemo(
    () =>
      cardFilter === 'all'
        ? CHINESE_CARDS
        : CHINESE_CARDS.filter((c) => c.group === cardFilter),
    [cardFilter]
  );

  const dayVisitedCount = useMemo(
    () => currentDayPlan.stops.filter((s) => visitedIds.includes(s.id)).length,
    [currentDayPlan.stops, visitedIds]
  );

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const timer = window.setTimeout(() => setToastMsg(null), 2400);
    return () => window.clearTimeout(timer);
  }, [toastMsg]);

  const handleCopyText = useCallback(
    async (text: string, label: string) => {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(text);
        } else {
          const ta = document.createElement('textarea');
          ta.value = text;
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          document.body.removeChild(ta);
        }
        showToast(`${label} 중국어 복사 완료`);
      } catch {
        showToast('복사에 실패했습니다. 화면의 주소를 길게 눌러 복사해 주세요.');
      }
    },
    [showToast]
  );

  const handleToggleVisited = useCallback((stopId: string) => {
    setVisitedIds((prev) => {
      const next = prev.includes(stopId)
        ? prev.filter((id) => id !== stopId)
        : [...prev, stopId];
      try {
        localStorage.setItem(VISITED_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage write error
      }
      return next;
    });
  }, []);

  const handleSelectDay = (dayNum: number) => {
    setSelectedDay(dayNum);
    setMapSelectedStopId(null);
  };

  const handleDownloadHtml = () => {
    downloadStandaloneHtmlFile();
    showToast('모바일용 단일 HTML 파일(yantai-hyodo-2027.html)이 저장되었습니다.');
  };

  const handleSwitchTab = (tab: ActiveTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-[#1D1B18] pb-24 md:pb-12">
      {/* Top Bar Contract: 3 exact zones separated by gap-8 */}
      <header className="sticky top-0 z-30 h-[54px] bg-[#F8F7F4]/95 backdrop-blur-md border-b border-[#E6E2DA]">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleSwitchTab('schedule')}
            className="text-base sm:text-lg font-bold tracking-tight text-[#1D1B18] whitespace-nowrap shrink-0 cursor-pointer"
          >
            옌타이 효도여행
          </button>

          {/* Zone 2: Desktop Single-Line Text Nav Links */}
          <nav
            aria-label="주요 메뉴"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {(
              [
                ['schedule', '날짜별 일정'],
                ['map', '동선 지도'],
                ['guide', '맛집 · 쇼핑'],
                ['cards', '중국어 카드'],
              ] as [ActiveTab, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => handleSwitchTab(key)}
                className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === key
                    ? 'border-[#8B2635] text-[#8B2635] font-semibold'
                    : 'border-transparent text-[#5E5A54] hover:text-[#1D1B18]'
                }`}
              >
                {label}
              </button>
            ))}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={handleDownloadHtml}
              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#8B2635] hover:bg-[#731E2B] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 shrink-0" />
              <span>단일 HTML 저장</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Responsive Layout */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7">
        {/* Compact Editorial Hero Header + Flight/Hotel Strip */}
        <section className="mb-6 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#5E5A54] tabular-nums">
              <span className="font-semibold text-[#8B2635]">{TRIP_META.dateRange}</span>
              <span aria-hidden="true">·</span>
              <span>{TRIP_META.travelers}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1D1B18] [text-wrap:balance]">
              장모님과 함께하는 따뜻한 옌타이 4박 5일
            </h1>
            <p className="text-sm text-[#5E5A54] max-w-2xl">
              추운 1월 바닷바람을 피해 하루 주요 장소 1곳만 여유롭게 다녀오는 실내 쇼핑몰 · 온천 마사지 · 미식 중심 효도 코스입니다.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setBookingModalOpen(true)}
              className="min-h-[44px] px-4 rounded-xl bg-white border border-[#E6E2DA] hover:bg-[#F1EFEA] text-xs font-semibold text-[#1D1B18] inline-flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
            >
              <Plane className="w-4 h-4 text-[#1F4E5F]" />
              <span>항공 · 호텔 예약정보</span>
            </button>
            <button
              type="button"
              onClick={() => setFullscreenCardId('card-hotel')}
              className="min-h-[44px] px-4 rounded-xl bg-[#1F4E5F] hover:bg-[#173C49] text-xs font-semibold text-white inline-flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
            >
              <MessageSquareText className="w-4 h-4" />
              <span>숙소 큰글씨 카드</span>
            </button>
          </div>
        </section>

        {/* Desktop 2-Column Split / Mobile Stacked Workspace */}
        <div className="lg:grid lg:grid-cols-12 lg:gap-8 items-start">
          {/* Primary Column */}
          <div className="lg:col-span-7 space-y-5">
            {/* Live Weather Card on Schedule View */}
            {activeTab === 'schedule' && (
              <WeatherStrip
                weather={weather}
                loading={weatherLoading}
                errorMsg={weatherError}
                onRefresh={refreshWeather}
              />
            )}

            {/* Day Selector (shown on Schedule & Map tabs) */}
            {(activeTab === 'schedule' || activeTab === 'map') && (
              <div
                role="tablist"
                aria-label="여행 일차 선택"
                className="grid grid-cols-5 gap-1.5 sm:gap-2"
              >
                {ITINERARY_DAYS.map((day) => {
                  const isActive = day.day === selectedDay;
                  return (
                    <button
                      key={day.day}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => handleSelectDay(day.day)}
                      className={`min-h-[54px] px-1.5 py-2 rounded-2xl border text-center transition-colors cursor-pointer flex flex-col items-center justify-center ${
                        isActive
                          ? 'bg-[#8B2635] border-[#8B2635] text-white'
                          : 'bg-white border-[#E6E2DA] text-[#5E5A54] hover:border-[#C9C3B8] hover:text-[#1D1B18]'
                      }`}
                    >
                      <span className="text-xs sm:text-sm font-bold leading-tight whitespace-nowrap">
                        Day {day.day}
                      </span>
                      <span
                        className={`text-[11px] mt-0.5 tabular-nums whitespace-nowrap ${
                          isActive ? 'text-white/90' : 'text-[#7A756D]'
                        }`}
                      >
                        {day.shortDate}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* VIEW 1: SCHEDULE TIMELINE */}
            {activeTab === 'schedule' && (
              <div className="space-y-4">
                {/* Day Header Summary */}
                <div className="bg-white border border-[#E6E2DA] rounded-2xl p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5E5A54] tabular-nums">
                    <div>
                      <span className="font-semibold text-[#8B2635]">
                        {currentDayPlan.dateLabel} {currentDayPlan.weekday}
                      </span>
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span>{currentDayPlan.indoorRatio}</span>
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span>도보 {currentDayPlan.walkingLevel}</span>
                    </div>
                    <span className="font-semibold text-[#1F4E5F]">
                      진행 {dayVisitedCount}/{currentDayPlan.stops.length}
                    </span>
                  </div>

                  <h2 className="mt-1.5 text-lg sm:text-xl font-bold text-[#1D1B18] [text-wrap:balance]">
                    {currentDayPlan.themeTitle}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#5E5A54]">
                    {currentDayPlan.daySummary}
                  </p>
                </div>

                {/* Stops List */}
                <div className="space-y-3.5">
                  {currentDayPlan.stops.map((stop, idx) => {
                    const prevStop = idx > 0 ? currentDayPlan.stops[idx - 1] : undefined;
                    const isVisited = visitedIds.includes(stop.id);

                    return (
                      <article
                        key={stop.id}
                        className={`rounded-2xl border transition-colors ${
                          stop.isMainSpot
                            ? 'bg-[#FFFCFC] border-[#D5B5BA]'
                            : 'bg-white border-[#E6E2DA]'
                        }`}
                      >
                        {/* Didi Transition Strip between stops */}
                        {stop.didiFromPrev && (
                          <div className="px-4 py-2.5 bg-[#F8F7F4] border-b border-[#ECE8E0] rounded-t-2xl flex flex-wrap items-center justify-between gap-2 text-xs">
                            <div className="flex items-center gap-1.5 text-[#1F4E5F] font-semibold tabular-nums">
                              <Car className="w-3.5 h-3.5 shrink-0" />
                              <span>
                                디디 6인승 {stop.didiFromPrev.duration} · {stop.didiFromPrev.distance} ·{' '}
                                {stop.didiFromPrev.fareCny}
                              </span>
                            </div>
                            <span className="text-[#5E5A54]">{stop.didiFromPrev.vehicleNote}</span>
                          </div>
                        )}

                        <div className="p-4 sm:p-5">
                          <div className="flex items-start justify-between gap-3">
                            <div
                              className="min-w-0 flex-1 cursor-pointer"
                              onClick={() => {
                                setMapSelectedStopId(stop.id);
                                setActiveStopContext({ stop, prevStop });
                              }}
                            >
                              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#5E5A54] tabular-nums">
                                <span className="font-bold text-[#8B2635]">{stop.time}</span>
                                <span aria-hidden="true">·</span>
                                <span className={stop.isMainSpot ? 'font-semibold text-[#8B2635]' : ''}>
                                  {stop.categoryLabel}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span>{stop.indoorNote}</span>
                              </div>

                              <h3
                                className={`mt-1 text-base sm:text-lg font-bold tracking-tight ${
                                  isVisited ? 'text-[#7A756D] line-through' : 'text-[#1D1B18]'
                                }`}
                              >
                                {stop.titleKo}
                              </h3>
                              <div className="text-xs text-[#5E5A54] mt-0.5 break-all">
                                {stop.titleZh} · {stop.addressZh}
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleToggleVisited(stop.id)}
                              aria-label={isVisited ? '방문 완료 해제' : '방문 완료 표시'}
                              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#5E5A54] hover:bg-[#F1EFEA] shrink-0 cursor-pointer"
                            >
                              {isVisited ? (
                                <CheckCircle2 className="w-5 h-5 text-[#1F4E5F]" />
                              ) : (
                                <Circle className="w-5 h-5 text-[#C9C3B8]" />
                              )}
                            </button>
                          </div>

                          <p className="mt-2.5 text-sm leading-relaxed text-[#2C2925]">
                            {stop.summary}
                          </p>

                          {stop.mustEatOrBuy && stop.mustEatOrBuy.length > 0 && (
                            <ul className="mt-3 space-y-1 text-sm text-[#1D1B18]">
                              {stop.mustEatOrBuy.map((item) => (
                                <li key={item} className="flex items-start gap-2">
                                  <span className="text-[#8B2635] font-bold" aria-hidden="true">
                                    ·
                                  </span>
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                          )}

                          <div className="mt-3 p-3 rounded-xl bg-[#F8F7F4] text-xs sm:text-sm leading-relaxed text-[#3B3833]">
                            <span className="font-semibold text-[#8B2635]">장모님 배려 팁: </span>
                            {stop.seniorTip}
                          </div>

                          {/* Row Action Buttons */}
                          <div className="mt-3.5 flex flex-wrap items-center gap-2">
                            <a
                              href={buildAmapNavUrl(
                                stop.coord,
                                stop.titleZh,
                                prevStop?.coord,
                                prevStop?.titleZh
                              )}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="min-h-[44px] px-3.5 rounded-xl bg-[#8B2635] hover:bg-[#731E2B] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap flex-1 sm:flex-initial"
                            >
                              <Navigation className="w-3.5 h-3.5 shrink-0" />
                              <span>고덕지도 길찾기</span>
                            </a>

                            <button
                              type="button"
                              onClick={() =>
                                handleCopyText(`${stop.titleZh} (${stop.addressZh})`, stop.titleKo)
                              }
                              className="min-h-[44px] px-3.5 rounded-xl bg-[#F1EFEA] hover:bg-[#E6E2DA] text-[#1D1B18] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
                            >
                              <Copy className="w-3.5 h-3.5 shrink-0" />
                              <span>주소 복사</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setMapSelectedStopId(stop.id);
                                setActiveStopContext({ stop, prevStop });
                              }}
                              className="min-h-[44px] px-3 rounded-xl border border-[#E6E2DA] hover:bg-[#F8F7F4] text-[#5E5A54] text-xs font-semibold inline-flex items-center justify-center gap-1 transition-colors whitespace-nowrap cursor-pointer"
                            >
                              <span>상세</span>
                              <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            )}

            {/* VIEW 2: FULL ROUTE MAP VIEW */}
            {activeTab === 'map' && (
              <div className="space-y-4">
                <RouteMap
                  dayPlan={currentDayPlan}
                  selectedStopId={mapSelectedStopId}
                  onSelectStop={(stop, prevStop) => {
                    setMapSelectedStopId(stop.id);
                    setActiveStopContext({ stop, prevStop });
                  }}
                  onCopyAddress={handleCopyText}
                />

                <div className="bg-white border border-[#E6E2DA] rounded-2xl p-4 sm:p-5 space-y-2">
                  <div className="text-xs font-semibold text-[#1F4E5F]">
                    중국 현지 고덕 지도(高德地图) & 디디 6인승 연동 안내
                  </div>
                  <p className="text-sm leading-relaxed text-[#3B3833]">
                    모든 장소의 좌표는 중국 공식 고덕 지도 좌표계(GCJ-02)로 맞춰져 있어 현지에서 위치 오차 없이 정확한 정문으로 안내합니다. 고덕 지도 앱이 설치되어 있으면 버튼 클릭 시 바로 앱 내 자동차 길찾기가 실행됩니다.
                  </p>
                </div>
              </div>
            )}

            {/* VIEW 3: CURATED RESTAURANTS, SNACKS, MALLS & SPA */}
            {activeTab === 'guide' && (
              <div className="space-y-4">
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                  {(
                    [
                      ['all', '전체 추천'],
                      ['food', '한국인 맛집'],
                      ['snack', '필수 간식'],
                      ['mall', '실내 쇼핑몰'],
                      ['spa', '온천 · 마사지'],
                    ] as [GuideFilter, string][]
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setGuideFilter(key)}
                      className={`min-h-[44px] px-4 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        guideFilter === key
                          ? 'bg-[#1D1B18] text-white'
                          : 'bg-white border border-[#E6E2DA] text-[#5E5A54] hover:text-[#1D1B18]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <div className="space-y-3.5">
                  {filteredGuides.map((place) => (
                    <article
                      key={place.id}
                      className="bg-white border border-[#E6E2DA] rounded-2xl p-4 sm:p-5 space-y-3"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#5E5A54] tabular-nums">
                          <span className="font-semibold text-[#8B2635]">{place.categoryLabel}</span>
                          <span aria-hidden="true">·</span>
                          <span>{place.dayTag}</span>
                          <span aria-hidden="true">·</span>
                          <span>{place.priceRange}</span>
                        </div>
                        <h3 className="mt-1 text-base sm:text-lg font-bold text-[#1D1B18]">
                          {place.nameKo}
                        </h3>
                        <div className="text-xs text-[#5E5A54] mt-0.5">
                          {place.nameZh} · {place.locationKo}
                        </div>
                        {place.spiceLevel && (
                          <div className="mt-1 text-xs font-medium text-[#1F4E5F]">
                            입맛 · 향신료: {place.spiceLevel}
                          </div>
                        )}
                      </div>

                      <div className="border-t border-[#F1EFEA] pt-3 space-y-1.5">
                        <div className="text-xs font-semibold text-[#5E5A54]">
                          꼭 주문·구입할 대표 항목
                        </div>
                        <ul className="space-y-1.5 text-sm text-[#1D1B18]">
                          {place.signatureItems.map((item) => (
                            <li key={item.ko} className="flex items-start justify-between gap-3">
                              <div>
                                <span className="font-semibold">{item.ko}</span>
                                <span className="text-xs text-[#5E5A54] ml-1.5">{item.zh}</span>
                                {item.note && (
                                  <span className="text-xs text-[#5E5A54]"> — {item.note}</span>
                                )}
                              </div>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="p-3 rounded-xl bg-[#F8F7F4] text-xs sm:text-sm leading-relaxed text-[#3B3833]">
                        <span className="font-semibold text-[#8B2635]">효도 추천 포인트: </span>
                        {place.seniorNote}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <a
                          href={buildAmapNavUrl(place.coord, place.nameZh)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="min-h-[44px] px-4 rounded-xl bg-[#8B2635] hover:bg-[#731E2B] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 flex-1 sm:flex-initial whitespace-nowrap"
                        >
                          <Navigation className="w-3.5 h-3.5 shrink-0" />
                          <span>고덕지도 길찾기</span>
                        </a>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopyText(`${place.nameZh} (${place.addressZh})`, place.nameKo)
                          }
                          className="min-h-[44px] px-4 rounded-xl bg-[#F1EFEA] hover:bg-[#E6E2DA] text-[#1D1B18] text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5 shrink-0" />
                          <span>중국어 이름 복사</span>
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            )}

            {/* VIEW 4: LARGE-TEXT CHINESE SHOW CARDS */}
            {activeTab === 'cards' && (
              <div className="space-y-4">
                <div className="bg-white border border-[#E6E2DA] rounded-2xl p-4">
                  <div className="text-sm font-bold text-[#1D1B18]">
                    택시 기사님 · 식당 · 마사지샵용 중국어 큰글씨 카드
                  </div>
                  <p className="text-xs text-[#5E5A54] mt-1">
                    카드를 누르면 어두운 배경에 초대형 흰 글씨로 열립니다. 중국어 음성 재생과 복사도 바로 가능합니다.
                  </p>
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                  {(
                    [
                      ['all', '전체 카드'],
                      ['taxi', '목적지 · 택시'],
                      ['restaurant', '식당 주문'],
                      ['spa', '마사지 · 온천'],
                      ['senior', '어르신 배려'],
                    ] as [CardFilter, string][]
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setCardFilter(key)}
                      className={`min-h-[44px] px-4 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        cardFilter === key
                          ? 'bg-[#1D1B18] text-white'
                          : 'bg-white border border-[#E6E2DA] text-[#5E5A54] hover:text-[#1D1B18]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <div className="space-y-3">
                  {filteredCards.map((card) => (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => setFullscreenCardId(card.id)}
                      className="w-full text-left bg-white border border-[#E6E2DA] hover:border-[#8B2635] rounded-2xl p-4 sm:p-5 transition-colors cursor-pointer group"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs text-[#5E5A54]">
                        <div>
                          <span className="font-semibold text-[#1F4E5F]">{card.groupLabel}</span>
                          <span className="mx-1.5" aria-hidden="true">·</span>
                          <span>{card.titleKo}</span>
                        </div>
                        <span className="inline-flex items-center gap-1 text-[#8B2635] font-semibold whitespace-nowrap shrink-0">
                          <Maximize2 className="w-3.5 h-3.5" />
                          <span>크게 보기</span>
                        </span>
                      </div>

                      <div className="mt-2.5 text-xl sm:text-2xl font-bold text-[#8B2635] leading-snug break-keep">
                        {card.zhMain}
                      </div>

                      {card.zhSub && (
                        <div className="mt-1 text-sm text-[#3B3833] break-keep">{card.zhSub}</div>
                      )}

                      <div className="mt-2 text-xs text-[#5E5A54]">
                        읽는 법: {card.pinyinKo}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Desktop Persistent Context Sidebar (Hidden on mobile where bottom tabs handle views) */}
          <aside className="hidden lg:block lg:col-span-5 space-y-5 sticky top-[74px]">
            {activeTab !== 'map' && (
              <RouteMap
                compact
                dayPlan={currentDayPlan}
                selectedStopId={mapSelectedStopId}
                onSelectStop={(stop, prevStop) => {
                  setMapSelectedStopId(stop.id);
                  setActiveStopContext({ stop, prevStop });
                }}
                onCopyAddress={handleCopyText}
              />
            )}

            {/* Quick Flight & Hotel Reference Card */}
            <section className="bg-white border border-[#E6E2DA] rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#1F4E5F]">
                  <Building2 className="w-4 h-4" />
                  <span>확정 숙소 · 항공 요약</span>
                </div>
                <button
                  type="button"
                  onClick={() => setBookingModalOpen(true)}
                  className="text-xs font-semibold text-[#8B2635] hover:underline cursor-pointer"
                >
                  원본 예약증 보기
                </button>
              </div>

              <div className="space-y-1">
                <div className="text-sm font-bold text-[#1D1B18]">{TRIP_META.hotel.nameKo}</div>
                <div className="text-xs font-semibold text-[#8B2635]">{TRIP_META.hotel.nameZh}</div>
                <div className="text-xs text-[#5E5A54]">{TRIP_META.hotel.addressZh}</div>
                <div className="text-xs text-[#5E5A54] pt-0.5">{TRIP_META.hotel.roomInfo}</div>
              </div>

              <div className="pt-3 border-t border-[#F1EFEA] space-y-1.5 text-xs tabular-nums">
                <div className="flex items-center justify-between">
                  <span className="text-[#5E5A54]">출국 · 1/9(토) MU550</span>
                  <span className="font-semibold text-[#1D1B18]">{TRIP_META.outbound.time}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#5E5A54]">귀국 · 1/13(수) MU267</span>
                  <span className="font-semibold text-[#1D1B18]">{TRIP_META.inbound.time}</span>
                </div>
              </div>

              <div className="pt-3 border-t border-[#F1EFEA] text-xs text-[#5E5A54] leading-relaxed">
                <span className="font-semibold text-[#1D1B18]">디디 6인승 기준: </span>
                시내 이동은 <strong className="text-[#8B2635]">六座商务(6인승)</strong> 1대로 5명 전원 편안히 이동 ({TRIP_META.didiGuide.avgCityFare}).
              </div>
            </section>
          </aside>
        </div>
      </main>

      {/* Mobile Fixed Bottom Tab Bar (<= 15% sticky height with top bar) */}
      <nav
        aria-label="모바일 하단 메뉴"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E6E2DA] pb-safe"
      >
        <div className="grid grid-cols-4 h-16 items-center">
          {(
            [
              ['schedule', '일정', CalendarDays],
              ['map', '동선지도', MapIcon],
              ['guide', '맛집·쇼핑', UtensilsCrossed],
              ['cards', '중국어카드', MessageSquareText],
            ] as const
          ).map(([key, label, Icon]) => {
            const isActive = activeTab === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => handleSwitchTab(key)}
                className={`min-h-[48px] flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                  isActive ? 'text-[#8B2635]' : 'text-[#5E5A54]'
                }`}
              >
                <Icon className="w-5 h-5" strokeWidth={isActive ? 2.4 : 1.9} />
                <span className="text-[11px] font-semibold tracking-tight whitespace-nowrap">
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Modals & Bottom Sheets */}
      <PlaceDetailSheet
        stop={activeStopContext?.stop ?? null}
        prevStop={activeStopContext?.prevStop}
        isVisited={activeStopContext ? visitedIds.includes(activeStopContext.stop.id) : false}
        onToggleVisited={handleToggleVisited}
        onClose={() => setActiveStopContext(null)}
        onCopyAddress={handleCopyText}
        onOpenChineseCard={(cardId) => setFullscreenCardId(cardId)}
      />

      <ChineseCardModal
        card={fullscreenCard}
        onClose={() => setFullscreenCardId(null)}
        onCopy={handleCopyText}
      />

      <BookingModal
        open={bookingModalOpen}
        onClose={() => setBookingModalOpen(false)}
        onCopyAddress={handleCopyText}
        onOpenHotelCard={() => setFullscreenCardId('card-hotel')}
      />

      {/* Toast Notification */}
      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-[#1D1B18] text-white text-xs sm:text-sm font-medium shadow-lg max-w-[92vw] text-center"
        >
          {toastMsg}
        </div>
      )}
    </div>
  );
}
