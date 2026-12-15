import { useCallback, useEffect, useState } from 'react';

export interface DailyForecastItem {
  date: string;
  label: string;
  tempMin: number;
  tempMax: number;
  weatherCode: number;
  conditionKo: string;
  precipProb: number;
}

export interface YantaiWeatherData {
  temperature: number;
  apparentTemperature: number;
  windSpeedKmh: number;
  humidity: number;
  weatherCode: number;
  conditionKo: string;
  seniorAdvice: string;
  fetchedAt: string;
  source: 'live' | 'cached' | 'fallback';
  daily: DailyForecastItem[];
}

const CACHE_KEY = 'yantai_hyodo_weather_v1';

export function mapWeatherCodeKo(code: number): string {
  if (code === 0) return '맑음';
  if (code === 1 || code === 2) return '구름 조금';
  if (code === 3) return '흐림';
  if (code === 45 || code === 48) return '안개';
  if (code >= 51 && code <= 57) return '이슬비';
  if (code >= 61 && code <= 67) return '비';
  if (code >= 71 && code <= 77) return '눈';
  if (code >= 80 && code <= 82) return '소나기';
  if (code >= 85 && code <= 86) return '눈보라';
  if (code >= 95) return '뇌우';
  return '구름';
}

export function getSeniorWeatherAdvice(temp: number, apparent: number, windKmh: number, code: number): string {
  if (code >= 71 && code <= 86) {
    return '눈 소식이 있습니다. 미끄럼 방지 신발을 신으시고 실내 쇼핑몰·온천 위주로 이동하세요.';
  }
  if (apparent <= -3 || windKmh >= 24) {
    return '바닷바람으로 체감 추위가 강합니다. 장모님 목도리·모자·핫팩을 챙기고 디디 차량이 도착한 뒤 로비에서 나가세요.';
  }
  if (temp <= 4) {
    return '겨울 추위가 이어집니다. 실내 난방과 바깥 기온 차가 크므로 입고 벗기 편한 경량 패딩·가디건 겹쳐 입기를 추천합니다.';
  }
  if (temp <= 14) {
    return '선선한 날씨입니다. 얇은 겉옷과 바람막이를 챙기시면 바닷가 이동 시 쾌적합니다.';
  }
  return '활동하기 쾌적한 기온입니다. 수분을 충분히 드시며 여유 있게 실내 코스를 즐기세요.';
}

function formatDayLabel(isoDate: string, idx: number): string {
  if (idx === 0) return '오늘';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  const weekdays = ['일', '월', '화', '수', '목', '금', '토'];
  return `${Number(parts[1])}/${Number(parts[2])} ${weekdays[d.getDay()]}`;
}

const FALLBACK_WEATHER: YantaiWeatherData = {
  temperature: 0,
  apparentTemperature: -4,
  windSpeedKmh: 18,
  humidity: 62,
  weatherCode: 2,
  conditionKo: '1월 평년 · 구름 조금',
  seniorAdvice:
    '옌타이 1월은 해풍으로 체감온도가 영하로 내려갑니다. 장모님 보온 내의·목도리·핫팩을 준비하시고 100% 실내 코스로 이동하세요.',
  fetchedAt: '평년 기준 안내',
  source: 'fallback',
  daily: [
    { date: '2027-01-09', label: '1/9 토', tempMin: -4, tempMax: 2, weatherCode: 2, conditionKo: '구름 조금', precipProb: 15 },
    { date: '2027-01-10', label: '1/10 일', tempMin: -5, tempMax: 1, weatherCode: 3, conditionKo: '흐림', precipProb: 20 },
    { date: '2027-01-11', label: '1/11 월', tempMin: -4, tempMax: 2, weatherCode: 0, conditionKo: '맑음', precipProb: 10 },
    { date: '2027-01-12', label: '1/12 화', tempMin: -3, tempMax: 3, weatherCode: 1, conditionKo: '구름 조금', precipProb: 10 },
    { date: '2027-01-13', label: '1/13 수', tempMin: -4, tempMax: 2, weatherCode: 2, conditionKo: '구름 조금', precipProb: 15 },
  ],
};

export function useYantaiWeather() {
  const [weather, setWeather] = useState<YantaiWeatherData>(() => {
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as YantaiWeatherData;
        return { ...parsed, source: 'cached' };
      }
    } catch {
      // Ignore storage errors
    }
    return FALLBACK_WEATHER;
  });
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fetchWeather = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const url =
        'https://api.open-meteo.com/v1/forecast?latitude=37.536&longitude=121.391' +
        '&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m' +
        '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max' +
        '&timezone=Asia%2FShanghai&forecast_days=5';

      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), 8000);
      const res = await fetch(url, { signal: controller.signal });
      window.clearTimeout(timer);

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const json = await res.json();
      const cur = json.current;
      const daily = json.daily;

      const temp = Math.round(cur.temperature_2m);
      const apparent = Math.round(cur.apparent_temperature);
      const wind = Math.round(cur.wind_speed_10m);
      const hum = Math.round(cur.relative_humidity_2m);
      const code = Number(cur.weather_code ?? 0);

      const dailyList: DailyForecastItem[] = (daily?.time ?? []).slice(0, 5).map((d: string, i: number) => {
        const dCode = Number(daily.weather_code?.[i] ?? 0);
        return {
          date: d,
          label: formatDayLabel(d, i),
          tempMin: Math.round(daily.temperature_2m_min?.[i] ?? 0),
          tempMax: Math.round(daily.temperature_2m_max?.[i] ?? 0),
          weatherCode: dCode,
          conditionKo: mapWeatherCodeKo(dCode),
          precipProb: Math.round(daily.precipitation_probability_max?.[i] ?? 0),
        };
      });

      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');

      const nextData: YantaiWeatherData = {
        temperature: temp,
        apparentTemperature: apparent,
        windSpeedKmh: wind,
        humidity: hum,
        weatherCode: code,
        conditionKo: mapWeatherCodeKo(code),
        seniorAdvice: getSeniorWeatherAdvice(temp, apparent, wind, code),
        fetchedAt: `${hh}:${mm} 기준`,
        source: 'live',
        daily: dailyList.length > 0 ? dailyList : FALLBACK_WEATHER.daily,
      };

      setWeather(nextData);
      try {
        localStorage.setItem(CACHE_KEY, JSON.stringify(nextData));
      } catch {
        // Ignore storage quota errors
      }
    } catch {
      setErrorMsg('오프라인이거나 날씨 서버 응답이 지연되어 저장된 정보를 표시합니다.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchWeather();
  }, [fetchWeather]);

  return { weather, loading, errorMsg, refresh: fetchWeather };
}
