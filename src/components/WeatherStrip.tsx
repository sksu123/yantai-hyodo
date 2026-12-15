import { useState } from 'react';
import { Cloud, CloudRain, CloudSnow, RefreshCw, Sun, Wind, ChevronDown, ChevronUp } from 'lucide-react';
import type { YantaiWeatherData } from '../hooks/useYantaiWeather';

interface WeatherStripProps {
  weather: YantaiWeatherData;
  loading: boolean;
  errorMsg: string | null;
  onRefresh: () => void;
}

function WeatherGlyph({ code, className = 'w-5 h-5' }: { code: number; className?: string }) {
  if (code === 0) return <Sun className={className} aria-hidden="true" />;
  if (code >= 71 && code <= 86) return <CloudSnow className={className} aria-hidden="true" />;
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
    return <CloudRain className={className} aria-hidden="true" />;
  }
  return <Cloud className={className} aria-hidden="true" />;
}

export function WeatherStrip({ weather, loading, errorMsg, onRefresh }: WeatherStripProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <section
      aria-label="옌타이 실시간 날씨"
      className="bg-white border border-[#E6E2DA] rounded-2xl p-4 sm:p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#5E5A54]">
            <span className="font-semibold text-[#1F4E5F]">옌타이 지부구 실시간 날씨</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {weather.source === 'live'
                ? `실시간 ${weather.fetchedAt}`
                : weather.source === 'cached'
                  ? `최근 저장 ${weather.fetchedAt}`
                  : weather.fetchedAt}
            </span>
          </div>

          <div className="mt-2 flex items-baseline gap-3">
            <div className="flex items-center gap-2 text-[#1D1B18]">
              <WeatherGlyph code={weather.weatherCode} className="w-6 h-6 text-[#1F4E5F]" />
              <span className="text-3xl font-bold tracking-tight tabular-nums">
                {weather.temperature}°C
              </span>
            </div>
            <div className="text-sm text-[#5E5A54] tabular-nums">
              <span className="font-medium text-[#1D1B18]">{weather.conditionKo}</span>
              <span className="mx-1.5" aria-hidden="true">·</span>
              <span>체감 {weather.apparentTemperature}°</span>
            </div>
          </div>

          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#5E5A54] tabular-nums">
            <span className="inline-flex items-center gap-1">
              <Wind className="w-3.5 h-3.5 text-[#1F4E5F]" aria-hidden="true" />
              풍속 {weather.windSpeedKmh}km/h
            </span>
            <span aria-hidden="true">·</span>
            <span>습도 {weather.humidity}%</span>
            <span aria-hidden="true">·</span>
            <span>1월 평년 -4° ~ 2°C</span>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            aria-label="현지 날씨 새로고침"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#5E5A54] hover:text-[#1D1B18] hover:bg-[#F1EFEA] transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            aria-expanded={expanded}
            className="min-h-[44px] px-3 flex items-center gap-1 rounded-xl text-xs font-medium text-[#1F4E5F] bg-[#F1EFEA] hover:bg-[#E6E2DA] transition-colors whitespace-nowrap cursor-pointer"
          >
            <span>5일 예보</span>
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      <p className="mt-3 pt-3 border-t border-[#F1EFEA] text-sm leading-relaxed text-[#3B3833]">
        <span className="font-semibold text-[#8B2635]">장모님 복장 팁: </span>
        {weather.seniorAdvice}
      </p>

      {errorMsg && (
        <p className="mt-2 text-xs text-[#8B2635]">{errorMsg}</p>
      )}

      {expanded && (
        <div className="mt-3 pt-3 border-t border-[#E6E2DA] grid grid-cols-5 gap-2 text-center">
          {weather.daily.map((d) => (
            <div key={d.date} className="py-2 px-1 rounded-xl bg-[#F8F7F4]">
              <div className="text-[11px] font-medium text-[#5E5A54] whitespace-nowrap">{d.label}</div>
              <div className="my-1.5 flex justify-center text-[#1F4E5F]">
                <WeatherGlyph code={d.weatherCode} className="w-4 h-4" />
              </div>
              <div className="text-xs font-semibold text-[#1D1B18] tabular-nums">
                {d.tempMax}° <span className="text-[#7A756D] font-normal">/ {d.tempMin}°</span>
              </div>
              <div className="mt-0.5 text-[10px] text-[#5E5A54] truncate">{d.conditionKo}</div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
