import { useMemo, useState } from 'react';
import { Navigation, Compass, Copy, Check, MapPin } from 'lucide-react';
import {
  buildAmapMarkerUrl,
  buildAmapNavUrl,
  COORDS,
  type DayItinerary,
  type GeoCoord,
  type ScheduleStop,
  TRIP_META,
} from '../data/yantaiTripData';

interface RouteMapProps {
  dayPlan: DayItinerary;
  selectedStopId: string | null;
  onSelectStop: (stop: ScheduleStop, prevStop?: ScheduleStop) => void;
  onCopyAddress: (text: string, label: string) => void;
  compact?: boolean;
}

type MapScope = 'city' | 'region';

const VIEW_BOUNDS: Record<MapScope, { minLng: number; maxLng: number; minLat: number; maxLat: number }> = {
  city: {
    minLng: 121.352,
    maxLng: 121.468,
    minLat: 37.510,
    maxLat: 37.558,
  },
  region: {
    minLng: 120.96,
    maxLng: 121.48,
    minLat: 37.495,
    maxLat: 37.685,
  },
};

function projectPoint(coord: GeoCoord, scope: MapScope, width: number, height: number) {
  const b = VIEW_BOUNDS[scope];
  const padX = 42;
  const padY = 38;
  const x = padX + ((coord.lng - b.minLng) / (b.maxLng - b.minLng)) * (width - padX * 2);
  const y = height - padY - ((coord.lat - b.minLat) / (b.maxLat - b.minLat)) * (height - padY * 2);
  return { x, y };
}

export function RouteMap({
  dayPlan,
  selectedStopId,
  onSelectStop,
  onCopyAddress,
  compact = false,
}: RouteMapProps) {
  const hasAirport = useMemo(
    () => dayPlan.stops.some((s) => s.coord.lng < 121.2),
    [dayPlan.stops]
  );

  const [manualScope, setManualScope] = useState<MapScope | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const scope: MapScope = manualScope ?? (hasAirport ? 'region' : 'city');
  const svgW = 560;
  const svgH = compact ? 290 : 340;

  // Deduplicate stops with identical coordinates for clean pin numbers while preserving order labels
  const pinGroups = useMemo(() => {
    const groups: {
      key: string;
      coord: GeoCoord;
      indices: number[];
      primaryStop: ScheduleStop;
      prevStop?: ScheduleStop;
      isMain: boolean;
    }[] = [];

    dayPlan.stops.forEach((stop, idx) => {
      const key = `${stop.coord.lng.toFixed(4)},${stop.coord.lat.toFixed(4)}`;
      const existing = groups.find((g) => g.key === key);
      if (existing) {
        existing.indices.push(idx + 1);
        if (stop.isMainSpot) {
          existing.primaryStop = stop;
          existing.prevStop = idx > 0 ? dayPlan.stops[idx - 1] : undefined;
          existing.isMain = true;
        }
      } else {
        groups.push({
          key,
          coord: stop.coord,
          indices: [idx + 1],
          primaryStop: stop,
          prevStop: idx > 0 ? dayPlan.stops[idx - 1] : undefined,
          isMain: Boolean(stop.isMainSpot),
        });
      }
    });
    return groups;
  }, [dayPlan.stops]);

  const routePoints = useMemo(() => {
    const pts = dayPlan.stops.map((s) => projectPoint(s.coord, scope, svgW, svgH));
    return pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  }, [dayPlan.stops, scope, svgH]);

  const activeStopIndex = useMemo(() => {
    if (!selectedStopId) {
      const mainIdx = dayPlan.stops.findIndex((s) => s.isMainSpot);
      return mainIdx >= 0 ? mainIdx : 0;
    }
    const idx = dayPlan.stops.findIndex((s) => s.id === selectedStopId);
    return idx >= 0 ? idx : 0;
  }, [dayPlan.stops, selectedStopId]);

  const activeStop = dayPlan.stops[activeStopIndex] ?? dayPlan.stops[0];
  const prevForActive = activeStopIndex > 0 ? dayPlan.stops[activeStopIndex - 1] : undefined;

  const hotelPt = projectPoint(COORDS.hotel, scope, svgW, svgH);

  // Subtle decorative coastline curve representing Yantai Zhifu Bay (North of city)
  const coastlinePath =
    scope === 'city'
      ? `M 0 68 Q 140 82, 265 56 T 430 48 T ${svgW} 82 L ${svgW} 0 L 0 0 Z`
      : `M 0 58 Q 120 42, 260 120 T 465 190 T ${svgW} 175 L ${svgW} 0 L 0 0 Z`;

  const handleCopy = (stop: ScheduleStop) => {
    onCopyAddress(`${stop.titleZh} (${stop.addressZh})`, stop.titleKo);
    setCopiedId(stop.id);
    window.setTimeout(() => setCopiedId(null), 1600);
  };

  return (
    <section
      aria-label="고덕 지도 연동 동선 지도"
      className="bg-white border border-[#E6E2DA] rounded-2xl overflow-hidden"
    >
      <div className="px-4 py-3.5 border-b border-[#F1EFEA] flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2 text-xs text-[#5E5A54]">
            <span className="font-semibold text-[#1F4E5F]">Day {dayPlan.day} 최적화 동선</span>
            <span aria-hidden="true">·</span>
            <span>고덕 지도(GCJ-02) 기준</span>
          </div>
          <h3 className="text-sm font-semibold text-[#1D1B18] mt-0.5 truncate max-w-[260px] sm:max-w-none">
            {dayPlan.mainSpotName}
          </h3>
        </div>

        <div className="inline-flex items-center p-1 bg-[#F1EFEA] rounded-xl">
          <button
            type="button"
            onClick={() => setManualScope('city')}
            className={`px-3 py-1.5 min-h-[34px] text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              scope === 'city' ? 'bg-white text-[#1D1B18] shadow-xs' : 'text-[#5E5A54] hover:text-[#1D1B18]'
            }`}
          >
            시내 확대
          </button>
          <button
            type="button"
            onClick={() => setManualScope('region')}
            className={`px-3 py-1.5 min-h-[34px] text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              scope === 'region' ? 'bg-white text-[#1D1B18] shadow-xs' : 'text-[#5E5A54] hover:text-[#1D1B18]'
            }`}
          >
            공항 포함
          </button>
        </div>
      </div>

      {/* Interactive Vector Map Canvas */}
      <div className="relative bg-[#F5F2EB]">
        <svg
          viewBox={`0 0 ${svgW} ${svgH}`}
          className="w-full h-auto block select-none"
          role="img"
          aria-label={`Day ${dayPlan.day} 옌타이 이동 동선 지도`}
        >
          {/* Coastal Sea Area */}
          <path d={coastlinePath} fill="#DCE8EC" />
          <text
            x={scope === 'city' ? 290 : 350}
            y={scope === 'city' ? 30 : 48}
            fill="#476D7C"
            fontSize="11"
            fontWeight="600"
            letterSpacing="0.06em"
          >
            황해 · 옌타이만 (烟台芝罘湾)
          </text>

          {/* Subtle Major Arterial Roads */}
          {scope === 'city' && (
            <g stroke="#E4DFD4" strokeWidth="2.5" fill="none" strokeLinecap="round">
              <path d="M 18 195 Q 200 188, 360 185 T 540 165" />
              <path d="M 45 120 Q 250 112, 420 118 T 545 140" />
              <path d="M 110 85 L 118 280" />
              <path d="M 355 75 L 352 285" />
            </g>
          )}

          {scope === 'city' && (
            <g fill="#8B857B" fontSize="10" fontWeight="500">
              <text x="155" y="182">남대가 · 지추루 (南大街/只楚路)</text>
              <text x="240" y="106">베마루 해안도로 (北马路)</text>
            </g>
          )}

          {/* Hotel Base Reference Marker if not on route */}
          <g transform={`translate(${hotelPt.x}, ${hotelPt.y})`}>
            <circle r="14" fill="#1F4E5F" fillOpacity="0.1" />
          </g>

          {/* Route Polyline */}
          <polyline
            points={routePoints}
            fill="none"
            stroke="#8B2635"
            strokeWidth="3"
            strokeDasharray="6 5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Interactive Stop Pins */}
          {pinGroups.map((group) => {
            const pt = projectPoint(group.coord, scope, svgW, svgH);
            const isSelected = group.primaryStop.id === activeStop?.id;
            const isHotel = group.primaryStop.category === 'hotel';
            const labelText =
              group.primaryStop.titleKo.length > 13
                ? `${group.primaryStop.titleKo.slice(0, 12)}…`
                : group.primaryStop.titleKo;
            const pinFill = isSelected
              ? '#8B2635'
              : group.isMain
                ? '#8B2635'
                : isHotel
                  ? '#1F4E5F'
                  : '#3F3C36';

            const labelBelow = pt.y < 85;
            const labelAnchor = pt.x > svgW - 110 ? 'end' : pt.x < 100 ? 'start' : 'middle';
            const labelX = labelAnchor === 'end' ? -14 : labelAnchor === 'start' ? 14 : 0;
            const labelY = labelBelow ? 26 : -20;

            return (
              <g
                key={group.key}
                transform={`translate(${pt.x}, ${pt.y})`}
                onClick={() => onSelectStop(group.primaryStop, group.prevStop)}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                aria-label={`${group.primaryStop.titleKo} 선택`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectStop(group.primaryStop, group.prevStop);
                  }
                }}
              >
                {isSelected && <circle r="20" fill="#8B2635" fillOpacity="0.16" />}
                <circle
                  r={group.isMain || isSelected ? 13 : 11}
                  fill={pinFill}
                  stroke="#FFFFFF"
                  strokeWidth="2.5"
                />
                <text
                  textAnchor="middle"
                  dy="0.35em"
                  fill="#FFFFFF"
                  fontSize={group.indices.length > 1 ? '9' : '10.5'}
                  fontWeight="700"
                >
                  {group.indices.join('·')}
                </text>

                <text
                  x={labelX}
                  y={labelY}
                  textAnchor={labelAnchor}
                  fill="#1D1B18"
                  fontSize="11"
                  fontWeight={isSelected || group.isMain ? '700' : '600'}
                  stroke="#F5F2EB"
                  strokeWidth="3.5"
                  paintOrder="stroke"
                >
                  {labelText}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Map Legend Strip */}
        <div className="px-4 py-2 bg-white/90 border-t border-[#E6E2DA] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#5E5A54]">
          <span>핀을 눌러 고덕 지도 길찾기 · 디디 요금 확인</span>
          <span className="tabular-nums font-medium text-[#1F4E5F]">
            숙소: {TRIP_META.hotel.nameZh}
          </span>
        </div>
      </div>

      {/* Selected Stop Quick Action Bar */}
      {activeStop && (
        <div className="p-4 bg-white border-t border-[#E6E2DA]">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="text-xs text-[#5E5A54] tabular-nums">
                <span className="font-semibold text-[#8B2635]">{activeStop.time}</span>
                <span className="mx-1.5" aria-hidden="true">·</span>
                <span>{activeStop.categoryLabel}</span>
                {activeStop.didiFromPrev && (
                  <>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span>디디 6인승 {activeStop.didiFromPrev.duration} ({activeStop.didiFromPrev.fareCny})</span>
                  </>
                )}
              </div>
              <div className="mt-1 text-base font-bold text-[#1D1B18] truncate">
                {activeStop.titleKo}
              </div>
              <div className="text-xs text-[#5E5A54] mt-0.5 break-all">
                {activeStop.titleZh} · {activeStop.addressZh}
              </div>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-2">
            <a
              href={buildAmapNavUrl(
                activeStop.coord,
                activeStop.titleZh,
                prevForActive?.coord,
                prevForActive?.titleZh
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] px-3 py-2 rounded-xl bg-[#8B2635] hover:bg-[#731E2B] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <Navigation className="w-3.5 h-3.5 shrink-0" />
              <span>고덕지도 길찾기</span>
            </a>

            <a
              href={buildAmapMarkerUrl(activeStop.coord, activeStop.titleZh)}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] px-3 py-2 rounded-xl bg-[#1F4E5F] hover:bg-[#173C49] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <Compass className="w-3.5 h-3.5 shrink-0" />
              <span>고덕 위치보기</span>
            </a>

            <button
              type="button"
              onClick={() => handleCopy(activeStop)}
              className="col-span-2 sm:col-span-1 min-h-[44px] px-3 py-2 rounded-xl bg-[#F1EFEA] hover:bg-[#E6E2DA] text-[#1D1B18] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
            >
              {copiedId === activeStop.id ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#1F4E5F]" />
                  <span>중국어 복사됨</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>중국어 주소복사</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Full Day Route Sequence List */}
      {!compact && (
        <div className="px-4 pb-4 pt-1 border-t border-[#F1EFEA] bg-white">
          <div className="text-xs font-semibold text-[#5E5A54] py-2">
            Day {dayPlan.day} 순차 이동 구간 (누르면 고덕 지도 연결)
          </div>
          <div className="divide-y divide-[#F1EFEA]">
            {dayPlan.stops.map((stop, idx) => {
              const prev = idx > 0 ? dayPlan.stops[idx - 1] : undefined;
              const isSelected = stop.id === activeStop?.id;
              return (
                <button
                  key={stop.id}
                  type="button"
                  onClick={() => onSelectStop(stop, prev)}
                  className={`w-full py-3 px-2.5 flex items-center justify-between gap-3 text-left rounded-xl transition-colors cursor-pointer ${
                    isSelected ? 'bg-[#F8F7F4]' : 'hover:bg-[#F8F7F4]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center shrink-0 tabular-nums ${
                        isSelected
                          ? 'bg-[#8B2635] text-white'
                          : 'bg-[#F1EFEA] text-[#1D1B18]'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[#1D1B18] truncate">
                        {stop.titleKo}
                      </div>
                      <div className="text-xs text-[#5E5A54] truncate tabular-nums">
                        {stop.time} · {stop.didiFromPrev ? `디디 ${stop.didiFromPrev.duration} · ${stop.didiFromPrev.fareCny}` : stop.indoorNote}
                      </div>
                    </div>
                  </div>
                  <MapPin className="w-4 h-4 text-[#8B2635] shrink-0" />
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
