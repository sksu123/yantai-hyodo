export type PlaceCategory = 'transport' | 'hotel' | 'mall' | 'food' | 'snack' | 'spa' | 'indoor';

export interface GeoCoord {
  /** GCJ-02 longitude (for Amap / Gaode Map) */
  lng: number;
  /** GCJ-02 latitude (for Amap / Gaode Map) */
  lat: number;
}

export interface ScheduleStop {
  id: string;
  time: string;
  titleKo: string;
  titleZh: string;
  addressZh: string;
  category: PlaceCategory;
  categoryLabel: string;
  isMainSpot?: boolean;
  isIndoor: boolean;
  indoorNote: string;
  summary: string;
  seniorTip: string;
  didiFromPrev?: {
    duration: string;
    distance: string;
    fareCny: string;
    vehicleNote: string;
  };
  mustEatOrBuy?: string[];
  coord: GeoCoord;
  linkedCardId?: string;
}

export interface DayItinerary {
  day: number;
  dateLabel: string;
  weekday: string;
  shortDate: string;
  themeTitle: string;
  mainSpotName: string;
  indoorRatio: string;
  walkingLevel: string;
  daySummary: string;
  stops: ScheduleStop[];
}

export interface GuidePlace {
  id: string;
  category: 'food' | 'snack' | 'mall' | 'spa';
  categoryLabel: string;
  nameKo: string;
  nameZh: string;
  locationKo: string;
  addressZh: string;
  dayTag: string;
  priceRange: string;
  spiceLevel?: string;
  indoorNote: string;
  signatureItems: {
    ko: string;
    zh: string;
    note?: string;
  }[];
  seniorNote: string;
  coord: GeoCoord;
}

export interface ChineseCard {
  id: string;
  group: 'taxi' | 'restaurant' | 'spa' | 'senior';
  groupLabel: string;
  titleKo: string;
  zhMain: string;
  zhSub?: string;
  pinyinKo: string;
  meaningKo: string;
  tip?: string;
}

export const TRIP_META = {
  title: '옌타이 효도여행',
  subtitle: '80세 장모님과 5인 가족 · 1월 실내 힐링 4박 5일',
  dateRange: '2027.01.09(토) – 01.13(수)',
  travelers: '총 5명 (80세 장모님 · 부부 · 성인 자녀 남1·여1)',
  outbound: {
    route: '서울(ICN) → 옌타이(YNT)',
    date: '2027년 1월 9일 (토)',
    time: '11:55 – 12:25',
    flightNo: 'MU550 (중국동방항공)',
    duration: '약 1시간 30분 (시차 -1시간)',
  },
  inbound: {
    route: '옌타이(YNT) → 서울(ICN)',
    date: '2027년 1월 13일 (수)',
    time: '12:35 – 14:55',
    flightNo: 'MU267 (중국동방항공)',
    duration: '약 1시간 20분',
  },
  hotel: {
    nameEn: 'Rezen Hotel, high-speed railway station South Street, Yantai',
    nameKo: '리청 호텔 (옌타이 고속철도역 남대가점)',
    nameZh: '烟台高铁站南大街丽呈酒店',
    addressZh: '山东省烟台市芝罘区只楚路147号',
    roomInfo: '스마트 스테이 디럭스 패밀리룸 · 객실 2개 · 4박',
    checkIn: '2027.01.09 (토)',
    checkOut: '2027.01.13 (수)',
    coord: { lng: 121.3668, lat: 37.5356 } as GeoCoord,
  },
  didiGuide: {
    primaryVehicle: '디디 6인승 비즈니스 (六座商务 / 专车6座)',
    cityNote: '시내 이동 시 5명 전원이 한 차에 편안히 탑승 가능 (승하차 높이가 적당해 어르신께 쾌적)',
    airportNote: '공항 ↔ 호텔 구간은 24인치 이상 캐리어가 3개 이상이면 6인승 1대 + 일반(快车) 1대로 나눠 타거나 트렁크 넉넉한 6인승(GL8)을 권장합니다.',
    avgCityFare: '시내 구간당 약 15~25위안 (약 2,900~4,800원)',
  },
  voucherImageUrl: '/assets/aistudio/_____2026-12-15_143947_45483e4f.png',
};

export const COORDS = {
  airport: { lng: 120.9912, lat: 37.6599 },
  hotel: { lng: 121.3668, lat: 37.5356 },
  wanda: { lng: 121.3948, lat: 37.5343 },
  joyCity: { lng: 121.3958, lat: 37.5472 },
  changyu: { lng: 121.4059, lat: 37.5422 },
  chaoyang: { lng: 121.4018, lat: 37.5446 },
  jinyueSpa: { lng: 121.3774, lat: 37.5391 },
  zhenhua: { lng: 121.3890, lat: 37.5378 },
  lishiSeafood: { lng: 121.4024, lat: 37.5408 },
  fishermansWharf: { lng: 121.4535, lat: 37.5194 },
} as const;

/** Build Amap (Gaode Map) single location marker URL */
export function buildAmapMarkerUrl(coord: GeoCoord, nameZh: string): string {
  const params = new URLSearchParams({
    position: `${coord.lng},${coord.lat}`,
    name: nameZh,
    coordinate: 'gaode',
    callnative: '1',
    src: 'yantai_hyodo_2027',
  });
  return `https://uri.amap.com/marker?${params.toString()}`;
}

/** Build Amap (Gaode Map) car navigation URL (from previous stop or current GPS -> destination) */
export function buildAmapNavUrl(
  to: GeoCoord,
  toNameZh: string,
  from?: GeoCoord,
  fromNameZh?: string
): string {
  const params = new URLSearchParams({
    to: `${to.lng},${to.lat},${toNameZh}`,
    mode: 'car',
    policy: '1',
    coordinate: 'gaode',
    callnative: '1',
    src: 'yantai_hyodo_2027',
  });
  if (from && fromNameZh) {
    params.set('from', `${from.lng},${from.lat},${fromNameZh}`);
  }
  return `https://uri.amap.com/navigation?${params.toString()}`;
}

export const ITINERARY_DAYS: DayItinerary[] = [
  {
    day: 1,
    dateLabel: '2027년 1월 9일',
    weekday: '토요일',
    shortDate: '1/9 토',
    themeTitle: '도착 · 호텔 충분한 휴식 & 완다플라자 실내 첫 저녁',
    mainSpotName: '즈푸 완다플라자 (芝罘万达广场)',
    indoorRatio: '실내 95%',
    walkingLevel: '매우 여유',
    daySummary: '입국 후 바로 숙소에서 2시간 이상 푹 쉬고, 저녁에는 난방이 잘 되는 대형 쇼핑몰에서 향신료 적은 첫 식사를 즐깁니다.',
    stops: [
      {
        id: 'd1-airport',
        time: '12:25',
        titleKo: '옌타이 펑라이 국제공항 도착',
        titleZh: '烟台蓬莱国际机场',
        addressZh: '山东省烟台市蓬莱区潮水镇机场路',
        category: 'transport',
        categoryLabel: '항공 도착',
        isIndoor: true,
        indoorNote: '실내 수속 · 차량 탑승구 바로 연결',
        summary: 'MU550 편 도착 후 입국 수속과 수하물 수령. 서두르지 않고 장모님 페이스에 맞춰 이동합니다.',
        seniorTip: '공항 밖 바람이 매우 차갑습니다. 디디 차량이 도착하기 직전까지 실내 게이트 안에서 대기하세요.',
        coord: COORDS.airport,
        linkedCardId: 'card-hotel',
      },
      {
        id: 'd1-hotel',
        time: '14:30',
        titleKo: '리청 호텔 체크인 및 낮잠 휴식',
        titleZh: '烟台高铁站南大街丽呈酒店',
        addressZh: '山东省烟台市芝罘区只楚路147号',
        category: 'hotel',
        categoryLabel: '숙소 체크인',
        isIndoor: true,
        indoorNote: '객실 2개 배정 · Mlily 매트리스 휴식',
        summary: '체크인 후 장모님과 가족 모두 2시간 이상 따뜻하게 쉬며 이동 피로를 풉니다.',
        seniorTip: '프런트에 "조용하고 엘리베이터 가까운 옆방(相邻房间)"으로 요청하고 따뜻한 물을 미리 준비해 두세요.',
        didiFromPrev: {
          duration: '약 50분',
          distance: '약 42km',
          fareCny: '약 100~125위안',
          vehicleNote: '캐리어 많으면 디디 6인승 1대 + 일반 1대 권장',
        },
        coord: COORDS.hotel,
        linkedCardId: 'card-hotel',
      },
      {
        id: 'd1-wanda',
        time: '17:30',
        titleKo: '즈푸 완다플라자 (실내 쇼핑·저녁)',
        titleZh: '烟台芝罘万达广场',
        addressZh: '山东省烟台市芝罘区西关南街6号',
        category: 'mall',
        categoryLabel: '오늘의 메인 1곳',
        isMainSpot: true,
        isIndoor: true,
        indoorNote: '100% 실내 대형 복합쇼핑몰 · 에스컬레이터·엘리베이터 완비',
        summary: '옌타이 중심가 최대 복합 쇼핑몰. 추운 바람 걱정 없이 저녁 식사, 따뜻한 밀크티, 가벼운 구경까지 한 곳에서 해결합니다.',
        seniorTip: '1층 정문(1号门) 앞에서 바로 승하차하면 도보 거리가 최소화됩니다. 몰 곳곳에 휴식 의자가 많습니다.',
        didiFromPrev: {
          duration: '약 12분',
          distance: '약 3.6km',
          fareCny: '약 15~20위안',
          vehicleNote: '디디 6인승 (六座商务) 1대',
        },
        mustEatOrBuy: [
          '샤오차이위안(小菜园) — 마늘새우, 홍사오러우, 청경채볶음',
          '차지티(霸王茶姬) — 따뜻한 백아절현 자스민 밀크티',
          '팝마트(POP MART) & 1층 마트 간식 구경',
        ],
        coord: COORDS.wanda,
        linkedCardId: 'card-wanda',
      },
      {
        id: 'd1-return',
        time: '20:30',
        titleKo: '호텔 복귀 및 첫날 마무리',
        titleZh: '烟台高铁站南大街丽呈酒店',
        addressZh: '山东省烟台市芝罘区只楚路147号',
        category: 'hotel',
        categoryLabel: '숙소 복귀',
        isIndoor: true,
        indoorNote: '따뜻한 족욕·휴식',
        summary: '무리하지 않고 20시 30분경 숙소로 돌아와 내일을 위해 일찍 휴식합니다.',
        seniorTip: '실내 난방으로 건조할 수 있으니 침실에 젖은 수건이나 가습 요청을 해두면 어르신 목 보호에 좋습니다.',
        didiFromPrev: {
          duration: '약 12분',
          distance: '약 3.6km',
          fareCny: '약 15~20위안',
          vehicleNote: '디디 6인승 1대',
        },
        coord: COORDS.hotel,
        linkedCardId: 'card-hotel',
      },
    ],
  },
  {
    day: 2,
    dateLabel: '2027년 1월 10일',
    weekday: '일요일',
    shortDate: '1/10 일',
    themeTitle: '다위에청 오션뷰 실내 힐링 & 프리미엄 발·어깨 마사지',
    mainSpotName: '옌타이 다위에청 (烟台大悦城 · Joy City)',
    indoorRatio: '실내 100%',
    walkingLevel: '여유',
    daySummary: '바다가 바로 내려다보이는 따뜻한 실내 쇼핑몰에서 겨울 바다를 감상하고, 오후에는 어르신 맞춤 부드러운 마사지로 피로를 풉니다.',
    stops: [
      {
        id: 'd2-joycity',
        time: '11:00',
        titleKo: '옌타이 다위에청 (Joy City)',
        titleZh: '烟台大悦城',
        addressZh: '山东省烟台市芝罘区北马路150号',
        category: 'mall',
        categoryLabel: '오늘의 메인 1곳',
        isMainSpot: true,
        isIndoor: true,
        indoorNote: '100% 실내 오션뷰 복합몰 · 통창 바다 전망',
        summary: '호텔 조식 후 느긋하게 출발해 바닷가 바로 앞 대형 쇼핑몰에서 추위 없이 겨울 바다 풍경과 쇼핑을 즐깁니다.',
        seniorTip: '상층부 통창 라운지·카페에 앉아 있으면 바닷바람을 맞지 않고도 옌타이 항구와 바다를 한눈에 볼 수 있습니다.',
        didiFromPrev: {
          duration: '약 13분',
          distance: '약 4.1km',
          fareCny: '약 16~22위안',
          vehicleNote: '디디 6인승 1대',
        },
        mustEatOrBuy: [
          '희가덕(喜家德) — 쫄깃한 새우만두(虾仁水饺)·삼치만두',
          '헤이티(喜茶 HEYTEA) — 따뜻한 흑당 보바·과일티',
          '오션뷰 실내 카페에서 여유로운 티타임',
        ],
        coord: COORDS.joyCity,
        linkedCardId: 'card-joycity',
      },
      {
        id: 'd2-lunch',
        time: '12:30',
        titleKo: '희가덕 만두 (喜家德 · 다위에청 내)',
        titleZh: '喜家德虾仁水饺(大悦城店)',
        addressZh: '烟台大悦城 餐饮楼层',
        category: 'food',
        categoryLabel: '실내 점심',
        isIndoor: true,
        indoorNote: '쇼핑몰 내부 이동 · 엘리베이터 이용',
        summary: '향신료 거부감 없이 한국인 가족 모두가 좋아하는 산둥식 수교 전문점. 속이 부드럽고 따뜻해 어르신 점심으로 최고입니다.',
        seniorTip: '새우만두(虾仁水饺)와 따뜻한 토마토계란탕(西红柿鸡蛋汤)을 곁들이면 소화가 아주 잘 됩니다.',
        mustEatOrBuy: [
          '새우 수교 (虾仁水饺)',
          '삼선 만두 (三鲜水饺)',
          '부드러운 오이무침 & 따뜻한 국물',
        ],
        coord: COORDS.joyCity,
        linkedCardId: 'card-no-cilantro',
      },
      {
        id: 'd2-spa',
        time: '15:30',
        titleKo: '지부구 프리미엄 발·어깨 힐링 마사지',
        titleZh: '芝罘区高端足道SPA养生馆',
        addressZh: '烟台大悦城/万达商圈 精选连锁足道馆',
        category: 'spa',
        categoryLabel: '힐링 마사지',
        isIndoor: true,
        indoorNote: '5인 가족 프라이빗 룸(包间) · 따뜻한 족욕 + 차 제공',
        summary: '한약재 따뜻한 족욕과 부드러운 발·어깨·등 마사지(70분). 리클라이너 소파에 누워 가족끼리 담소를 나누며 쉬어갑니다.',
        seniorTip: '80세 장모님은 반드시 "가볍게(轻一点)" 카드를 보여드려 관절에 무리 없는 부드러운 마사지로 진행하세요.',
        didiFromPrev: {
          duration: '약 8분',
          distance: '약 2.0km',
          fareCny: '약 14~18위안',
          vehicleNote: '디디 6인승 1대 (또는 다위에청 인근 샵)',
        },
        coord: COORDS.zhenhua,
        linkedCardId: 'card-massage-gentle',
      },
      {
        id: 'd2-dinner',
        time: '18:00',
        titleKo: '용가 1인 회전 훠궈 (완다몰점)',
        titleZh: '龙歌自助小火锅(芝罘万达店)',
        addressZh: '烟台芝罘万达广场 3层',
        category: 'food',
        categoryLabel: '실내 저녁',
        isIndoor: true,
        indoorNote: '각자 1인 팟 · 개인 취향 육수 선택',
        summary: '장모님은 담백한 버섯탕·토마토탕, 자녀들은 마라탕 등 각자 1인 냄비로 깔끔하게 즐기는 옌타이 인기 훠궈입니다.',
        seniorTip: '장모님께는 자극 없는 버섯탕(菌汤)이나 사골탕(骨汤)을 선택하고, 부드러운 두부·배추·소고기를 건져 드리세요.',
        didiFromPrev: {
          duration: '약 6분',
          distance: '약 1.2km',
          fareCny: '약 13~16위안',
          vehicleNote: '디디 6인승 1대',
        },
        mustEatOrBuy: [
          '1인 개인 냄비 (버섯탕·토마토탕·마라탕)',
          '신선한 소고기·완자·버섯·고구마당면',
          '디저트 코너 에그타르트 & 생망고',
        ],
        coord: COORDS.wanda,
        linkedCardId: 'card-mild-warm',
      },
    ],
  },
  {
    day: 3,
    dateLabel: '2027년 1월 11일',
    weekday: '월요일',
    shortDate: '1/11 월',
    themeTitle: '장유 와인박물관 · 이씨거다탕 개불덮밥 & 어인부두 평지 인생사진',
    mainSpotName: '장유 와인박물관 & 해창 어인부두 (평지 해안 포토스팟)',
    indoorRatio: '실내 80% · 평지 20%',
    walkingLevel: '여유 (계단 없는 평지)',
    daySummary: '오전에는 실내 와인박물관과 이씨거다탕 개불덮밥을 즐기고, 오후 가장 따뜻한 시간대에 계단 없는 평지 명소 어인부두에서 가족 인생사진과 실내 티타임을 가집니다.',
    stops: [
      {
        id: 'd3-changyu',
        time: '10:30',
        titleKo: '장유 와인문화박물관 (실내 관람·시음)',
        titleZh: '张裕酒文化博物馆',
        addressZh: '山东省烟台市芝罘区大马路56号',
        category: 'indoor',
        categoryLabel: '실내 관람',
        isIndoor: true,
        indoorNote: '실내 전시관 + 100년 지하 와인 저장고 (엘리베이터 완비)',
        summary: '1892년 설립된 중국 최초 와이너리의 역사와 거대한 오크통 지하 저장고를 둘러보고, 화이트·레드·브랜디 시음을 즐깁니다.',
        seniorTip: '지하 셀러는 약간 서늘하므로 외투를 걸치고 들어가세요. 내부에 엘리베이터와 휴식 벤치가 있어 천천히 관람하기 좋습니다.',
        didiFromPrev: {
          duration: '약 15분',
          distance: '약 5.2km',
          fareCny: '약 18~24위안',
          vehicleNote: '디디 6인승 1대 (호텔 정문 출발)',
        },
        mustEatOrBuy: [
          '입장권 포함 와인·브랜디 시음 체험',
          '장유(张裕) 기념 와인 & 와인 초콜릿',
        ],
        coord: COORDS.changyu,
        linkedCardId: 'card-changyu',
      },
      {
        id: 'd3-lunch',
        time: '12:15',
        titleKo: '이씨거다탕 (개불덮밥 & 해물 수제비탕)',
        titleZh: '李氏疙瘩汤·本地海鲜·老烟台菜(烟台山店)',
        addressZh: '山东省烟台市芝罘区向阳街道阜民街25-1号',
        category: 'food',
        categoryLabel: '필수 맛집',
        isIndoor: true,
        indoorNote: '따뜻한 실내 좌석 · 박물관에서 차로 5분',
        summary: '옌타이 필수 미식인 쫄깃하고 감칠맛 나는 개불덮밥(하이창라오판)과 속이 확 풀리는 따뜻한 해물 수제비탕(거다탕)을 맛보는 대표 로컬 맛집입니다.',
        seniorTip: '개불덮밥(海肠捞饭)은 주문 시 "어르신용으로 잘게 썰어 부드럽게" 요청하시고, 따뜻한 해물 거다탕과 부드러운 생선찜을 함께 드시면 장모님 만족도가 최고입니다.',
        didiFromPrev: {
          duration: '약 5분',
          distance: '약 0.8km',
          fareCny: '약 12~15위안',
          vehicleNote: '짧은 거리지만 겨울 바람을 피해 디디 이동 추천',
        },
        mustEatOrBuy: [
          '개불덮밥 (海肠捞饭 · 하이창라오판 — 옌타이 필수 별미)',
          '해물 거다탕 (海鲜疙瘩汤 — 부드러운 해물 수제비탕)',
          '간장 생선찜 (清蒸海鱼) & 마늘 가리비찜',
        ],
        coord: COORDS.lishiSeafood,
        linkedCardId: 'card-lishi',
      },
      {
        id: 'd3-wharf',
        time: '14:00',
        titleKo: '연태 해창 어인부두 (평지 유럽풍 바다 풍경·인생사진)',
        titleZh: '烟台海昌渔人码头',
        addressZh: '山东省烟台市莱山区滨海中路45号',
        category: 'indoor',
        categoryLabel: '오늘의 풍경 명소',
        isMainSpot: true,
        isIndoor: false,
        indoorNote: '계단·언덕 없는 100% 평지 해안 데크 · 바로 옆 오션뷰 실내 카페',
        summary: '빈하이중로 해안도로를 따라 따뜻한 차 안에서 바다 드라이브를 즐기며 도착하는 옌타이 최고 포토 명소! 프라하풍 빨간 지붕 건물과 푸른 겨울 바다, 바다 철길 포토존에서 5인 가족 인생사진을 남기고 바로 실내 카페에서 몸을 녹입니다.',
        seniorTip: '언덕과 계단이 전혀 없어 80세 장모님도 편안히 걸으실 수 있습니다. 정문 바로 앞에서 내려 15~20분만 천천히 사진을 찍으신 뒤, 바로 옆 따뜻한 실내 오션뷰 카페에서 생강차·커피와 간식을 즐기세요.',
        didiFromPrev: {
          duration: '약 15분',
          distance: '약 6.5km',
          fareCny: '약 20~26위안',
          vehicleNote: '디디 6인승 1대 (해안도로 드라이브 뷰 최고)',
        },
        mustEatOrBuy: [
          '유럽풍 붉은 지붕 & 바다 철길 가족 인생사진 촬영',
          '어인부두 오션뷰 실내 카페 따뜻한 차·디저트 휴식',
          '따뜻한 겨울 간식 (탕후루·베이커리)',
        ],
        coord: COORDS.fishermansWharf,
        linkedCardId: 'card-wharf',
      },
      {
        id: 'd3-rest',
        time: '16:15',
        titleKo: '호텔 조기 복귀 & 느긋한 저녁 휴식',
        titleZh: '烟台高铁站南大街丽呈酒店',
        addressZh: '山东省烟台市芝罘区只楚路147号',
        category: 'hotel',
        categoryLabel: '체력 회복',
        isIndoor: true,
        indoorNote: '이른 휴식 · 저녁은 호텔 인근 또는 배달로 가볍게',
        summary: '오후 4시 무렵 숙소로 여유롭게 복귀해 장모님 피로가 쌓이지 않도록 체력을 비축합니다. 점심을 든든하게 드셨으므로 저녁은 가볍게 해결합니다.',
        seniorTip: '피곤하시면 객실에서 메이퇀/알리페이 배달로 따뜻한 죽·만두·과일을 시켜 가족끼리 편하게 드시는 것도 좋은 선택입니다.',
        didiFromPrev: {
          duration: '약 22분',
          distance: '약 9.8km',
          fareCny: '약 26~34위안',
          vehicleNote: '디디 6인승 1대 (어인부두 정문 탑승)',
        },
        coord: COORDS.hotel,
        linkedCardId: 'card-hotel',
      },
    ],
  },
  {
    day: 4,
    dateLabel: '2027년 1월 12일',
    weekday: '화요일',
    shortDate: '1/12 화',
    themeTitle: '진웨란팅 온천스파 힐링 · 진화상샤 쇼핑 & 집품선만 해산물 뷔페',
    mainSpotName: '진웨란팅 온천스파 & 집품선만 해산물 뷔페 (진화상샤 8층)',
    indoorRatio: '실내 100%',
    walkingLevel: '매우 여유',
    daySummary: '추운 1월 효도여행의 하이라이트! 따뜻한 실내 온천스파에서 푹 쉬고, 진화상샤 백화점에서 귀국 선물을 산 뒤 야외 이동 없이 같은 건물 8층 집품선만 해산물 뷔페에서 성대한 마지막 밤 만찬을 즐깁니다.',
    stops: [
      {
        id: 'd4-spa',
        time: '11:00',
        titleKo: '진웨란팅 온천스파 (실내 탕취안 힐링)',
        titleZh: '金悦兰亭温泉酒店',
        addressZh: '山东省烟台市芝罘区前进路9号',
        category: 'spa',
        categoryLabel: '오늘의 메인 1곳',
        isMainSpot: true,
        isIndoor: true,
        indoorNote: '100% 실내 대형 온천·찜질·휴게홀·족욕 원스톱',
        summary: '호텔에서 차로 10분 거리의 대형 실내 탕취안. 따뜻한 온천욕 후 편안한 실내복을 입고 찜질방·리클라이너·과일·차·족욕을 한 공간에서 즐깁니다.',
        seniorTip: '80세 장모님은 너무 뜨거운 탕보다 38~40°C 미온탕에 10분 이내로 짧게 들어가시고, 미끄럼 방지 슬리퍼와 찜질 휴게홀 위주로 쉬시면 안전하고 개운합니다.',
        didiFromPrev: {
          duration: '약 9분',
          distance: '약 2.4km',
          fareCny: '약 13~17위안',
          vehicleNote: '디디 6인승 1대 (호텔에서 아주 가까움)',
        },
        mustEatOrBuy: [
          '실내 온천욕 & 저온 찜질 휴게 라운지',
          '휴게홀 따뜻한 과일차·간식 휴식',
          '선택형 발·어깨 마사지 (강도 약하게 요청)',
        ],
        coord: COORDS.jinyueSpa,
        linkedCardId: 'card-jinyue',
      },
      {
        id: 'd4-shopping',
        time: '16:00',
        titleKo: '진화상샤 백화점 귀국 선물 쇼핑',
        titleZh: '振华商厦(西区)',
        addressZh: '山东省烟台市芝罘区西大街18号',
        category: 'mall',
        categoryLabel: '마무리 쇼핑',
        isIndoor: true,
        indoorNote: '100% 실내 백화점 · 8층 집품선만 뷔페와 같은 건물!',
        summary: '옌타이 대표 백화점 진화상샤에서 연태고량주, 장유 와인, 보이차/우롱차, 말린 대추·사과칩 등 귀국 선물을 여유롭게 구입합니다.',
        seniorTip: '주류(연태고량주·와인)는 기내 반입이 불가하므로 반드시 위탁수하물(1인 면세 한도 2병/2L)용으로 뽁뽁이 포장을 요청하세요. 쇼핑 후 밖으로 나가지 않고 바로 8층 식당으로 올라갑니다.',
        didiFromPrev: {
          duration: '약 9분',
          distance: '약 2.5km',
          fareCny: '약 13~17위안',
          vehicleNote: '디디 6인승 1대 (진화상샤 서구 정문 하차)',
        },
        mustEatOrBuy: [
          '연태고량주 (烟台古酿) & 장유 와인',
          '옌타이 특산 사과칩·대추호두(枣夹核桃)',
          '따뜻한 중국 우롱차·자스민차 선물세트',
        ],
        coord: COORDS.zhenhua,
        linkedCardId: 'card-jipin',
      },
      {
        id: 'd4-dinner',
        time: '17:30',
        titleKo: '집품선만 해산물 뷔페 (마지막 밤 가족 만찬)',
        titleZh: '集品鲜湾海鲜自助料理(振华商厦店)',
        addressZh: '山东省烟台市芝罘区西大街18号振华商厦西区8层',
        category: 'food',
        categoryLabel: '필수 송별 만찬',
        isIndoor: true,
        indoorNote: '진화상샤 서구 8층 엘리베이터 직통 · 야외 이동 0분',
        summary: '한국인 옌타이 여행객에게 극찬받는 프리미엄 해산물 뷔페! 신선한 살아있는 새우·전복·가리비·게 요리와 따뜻한 해산물 찜, 스테이크, 과일·디저트·주류까지 5인 가족이 취향껏 호화롭게 즐깁니다.',
        seniorTip: '저녁 피크(18시 이후) 전인 17시 30분경 입장하면 대기 없이 편안한 좌석에 앉으실 수 있습니다. 장모님께는 바로 쪄내는 부드러운 전복·가리비 찜, 따뜻한 해산물 죽, 제철 과일을 챙겨 드리세요.',
        mustEatOrBuy: [
          '신선 해산물 찜·구이 (전복·새우·가리비·꽃게)',
          '사시미·초밥·철판 스테이크 & 즉석 요리',
          '따뜻한 해산물 죽·스프·고급 제철 과일·디저트',
        ],
        coord: COORDS.zhenhua,
        linkedCardId: 'card-jipin',
      },
    ],
  },
  {
    day: 5,
    dateLabel: '2027년 1월 13일',
    weekday: '수요일',
    shortDate: '1/13 수',
    themeTitle: '여유로운 조식 · 공항 이동 및 인천 귀국',
    mainSpotName: '옌타이 펑라이 국제공항 (烟台蓬莱国际机场)',
    indoorRatio: '실내 100%',
    walkingLevel: '매우 여유',
    daySummary: '오전 9시 30분 여유롭게 체크아웃 후 공항으로 이동해 면세점 구경과 휴식을 거쳐 12시 35분 비행기로 귀국합니다.',
    stops: [
      {
        id: 'd5-checkout',
        time: '08:30',
        titleKo: '호텔 조식 및 체크아웃 준비',
        titleZh: '烟台高铁站南大街丽呈酒店',
        addressZh: '山东省烟台市芝罘区只楚路147号',
        category: 'hotel',
        categoryLabel: '조식 · 체크아웃',
        isIndoor: true,
        indoorNote: '여유로운 아침 식사 · 09:30 로비 출발',
        summary: '따뜻한 호텔 조식을 드신 뒤 여권, 충전기, 보조배터리(기내 휴대 필수), 주류(위탁수하물)를 최종 점검합니다.',
        seniorTip: '중국 공항 보안검색은 보조배터리(CCC/용량 표기 확인)와 라이터 규정이 엄격합니다. 보조배터리는 꼭 기내 가방에 넣으세요.',
        coord: COORDS.hotel,
        linkedCardId: 'card-airport',
      },
      {
        id: 'd5-airport',
        time: '10:25',
        titleKo: '옌타이 펑라이 국제공항 도착 및 수속',
        titleZh: '烟台蓬莱国际机场 国际出发',
        addressZh: '山东省烟台市蓬莱区潮水镇机场路',
        category: 'transport',
        categoryLabel: '출국 수속',
        isMainSpot: true,
        isIndoor: true,
        indoorNote: '국제선 출발(国际出发) 하차 · 실내 라운지/게이트 대기',
        summary: '출발 2시간 전 여유 도착. 체크인 후 출국심사를 마치고 따뜻한 탑승구 앞 의자에서 편히 대기합니다.',
        seniorTip: '수속 시 80세 어르신 동반을 알리면 줄이 길 때 우대 안내를 받기 쉽습니다. 따뜻한 보온병은 검색대 통과 후 정수기에서 채우세요.',
        didiFromPrev: {
          duration: '약 50~55분',
          distance: '약 42km',
          fareCny: '약 100~125위안',
          vehicleNote: '캐리어 5인 기준 디디 6인승 1대 + 일반 1대 권장',
        },
        coord: COORDS.airport,
        linkedCardId: 'card-airport',
      },
      {
        id: 'd5-flight',
        time: '12:35',
        titleKo: 'MU267 출발 → 14:55 인천공항 도착',
        titleZh: 'MU267 烟台(YNT) → 首尔仁川(ICN)',
        addressZh: '烟台蓬莱国际机场 → 인천국제공항',
        category: 'transport',
        categoryLabel: '귀국 항공편',
        isIndoor: true,
        indoorNote: '비행시간 약 1시간 20분',
        summary: '즐겁고 따뜻했던 4박 5일 옌타이 가족 효도여행을 마무리하고 한국으로 안전하게 돌아옵니다.',
        seniorTip: '기내가 서늘할 수 있으니 얇은 가디건이나 무릎담요를 기내 가방에 챙겨 장모님께 덮어드리세요.',
        coord: COORDS.airport,
      },
    ],
  },
];

export const GUIDE_PLACES: GuidePlace[] = [
  {
    id: 'g-xiaocaiyuan',
    category: 'food',
    categoryLabel: '한국인 강추 맛집',
    nameKo: '샤오차이위안 (소채원)',
    nameZh: '小菜园新徽菜(烟台芝罘万达店)',
    locationKo: '즈푸 완다플라자 내',
    addressZh: '山东省烟台市芝罘区西关南街6号 万达广场',
    dayTag: 'Day 1 저녁',
    priceRange: '1인 60~80위안 (약 1.3만원)',
    spiceLevel: '향신료 거의 없음 (어르신 최상)',
    indoorNote: '완다몰 내부 쾌적한 실내 홀',
    signatureItems: [
      { ko: '마늘 당면 새우찜', zh: '蒜蓉粉丝虾', note: '한국인 1위 메뉴' },
      { ko: '홍사오러우 (동파육 스타일)', zh: '农家红烧肉', note: '부드럽고 달콤짭짤' },
      { ko: '마늘 청경채 볶음', zh: '蒜蓉青菜', note: '어르신 반찬 추천' },
    ],
    seniorNote: '향신료 냄새가 거의 없고 간이 정갈해 80세 어르신도 한국 반찬처럼 편하게 드십니다.',
    coord: COORDS.wanda,
  },
  {
    id: 'g-xijiade',
    category: 'food',
    categoryLabel: '한국인 강추 맛집',
    nameKo: '희가덕 새우만두 (시지아더)',
    nameZh: '喜家德虾仁水饺(大悦城店)',
    locationKo: '옌타이 다위에청 내',
    addressZh: '山东省烟台市芝罘区北马路150号 大悦城',
    dayTag: 'Day 2 점심',
    priceRange: '1인 35~50위안 (약 8천원)',
    spiceLevel: '향신료 없음 (담백함)',
    indoorNote: '다위에청 실내 식당가',
    signatureItems: [
      { ko: '통새우 물만두', zh: '虾三鲜水饺', note: '탱글한 통새우 식감' },
      { ko: '삼치·부추 만두', zh: '鲅鱼/喜三鲜水饺', note: '산둥 대표 만두' },
      { ko: '따뜻한 토마토 계란탕', zh: '西红柿鸡蛋汤', note: '부드러운 국물' },
    ],
    seniorNote: '갓 빚어 삶아내는 깔끔한 오픈 주방 체인점. 만두피가 부드럽고 소화가 잘 됩니다.',
    coord: COORDS.joyCity,
  },
  {
    id: 'g-longge',
    category: 'food',
    categoryLabel: '한국인 강추 맛집',
    nameKo: '용가 1인 회전 훠궈',
    nameZh: '龙歌自助小火锅(芝罘万达店)',
    locationKo: '즈푸 완다플라자 3층',
    addressZh: '山东省烟台市芝罘区西关南街6号 万达广场3层',
    dayTag: 'Day 2 저녁',
    priceRange: '1인 60~75위안 (무한리필)',
    spiceLevel: '개인별 선택 (버섯탕·토마토탕·마라탕)',
    indoorNote: '완다몰 3층 실내',
    signatureItems: [
      { ko: '버섯탕 / 사골탕 (안 매움)', zh: '菌汤锅 / 骨汤锅', note: '어르신 추천 육수' },
      { ko: '토마토탕 (새콤달콤)', zh: '番茄锅', note: '한국인 인기 육수' },
      { ko: '무제한 에그타르트 & 과일', zh: '蛋挞 & 水果', note: '디저트 무료' },
    ],
    seniorNote: '각자 개인 팟을 써서 위생적이고, 매운 음식을 못 드시는 장모님과 매운맛을 좋아하는 자녀가 함께 만족합니다.',
    coord: COORDS.wanda,
  },
  {
    id: 'g-lishi',
    category: 'food',
    categoryLabel: '필수 로컬 맛집',
    nameKo: '이씨거다탕 (개불덮밥 & 해물 수제비탕)',
    nameZh: '李氏疙瘩汤·本地海鲜·老烟台菜(烟台山店)',
    locationKo: '장유 와인박물관에서 차로 5분',
    addressZh: '山东省烟台市芝罘区向阳街道阜民街25-1号',
    dayTag: 'Day 3 점심',
    priceRange: '1인 70~100위안 (약 1.6만원)',
    spiceLevel: '순함 (해산물 본연의 감칠맛)',
    indoorNote: '따뜻한 실내 대형 식당 · 예약/일찍 방문 추천',
    signatureItems: [
      { ko: '개불덮밥 (하이창라오판)', zh: '海肠捞饭', note: '옌타이 필수 1위 별미' },
      { ko: '시그니처 해물 거다탕', zh: '海鲜疙瘩汤', note: '부드러운 해물 수제비탕' },
      { ko: '간장 생선찜 & 가리비찜', zh: '清蒸海鱼 / 蒜蓉扇贝', note: '살이 부드러워 어르신 강추' },
    ],
    seniorNote: '추운 겨울철 속이 확 풀리는 해물 수제비탕과 고소한 개불덮밥 조합이 환상적입니다. 장모님용으로 개불을 잘게 썰어달라고 부탁하세요.',
    coord: COORDS.lishiSeafood,
  },
  {
    id: 'g-jipin',
    category: 'food',
    categoryLabel: '필수 해산물 뷔페',
    nameKo: '집품선만 해산물 뷔페 (集品鲜湾)',
    nameZh: '集品鲜湾海鲜自助料理(振华商厦店)',
    locationKo: '진화상샤 백화점 서구 8층 (전화 +86 535-6208388)',
    addressZh: '山东省烟台市芝罘区西大街18号振华商厦西区8层',
    dayTag: 'Day 4 저녁 만찬',
    priceRange: '1인 약 180~230위안 (고급 무제한)',
    spiceLevel: '향신료 부담 없음 (찜·구이·사시미·죽·과일)',
    indoorNote: '진화상샤 쇼핑 후 엘리베이터 8층 직통 (야외 이동 0분)',
    signatureItems: [
      { ko: '신선 전복·대게·새우·가리비 찜', zh: '鲜活鲍鱼·螃蟹·大虾·扇贝', note: '살아있는 해산물 즉석 조리' },
      { ko: '사시미 · 철판 스테이크 · 구이', zh: '刺身 · 铁板牛排', note: '성인 자녀 최애 코너' },
      { ko: '따뜻한 해산물 죽 & 제철 과일·디저트', zh: '海鲜粥 · 时令水果', note: '80세 어르신 편한 메뉴 풍부' },
    ],
    seniorNote: '5인 가족 모두 각자 입맛대로 고를 수 있는 효도여행 최고의 송별 만찬! 저녁 17:30경 조금 일찍 방문하면 대기 없이 편한 테이블에 앉으실 수 있습니다.',
    coord: COORDS.zhenhua,
  },
  {
    id: 'g-chagee',
    category: 'snack',
    categoryLabel: '필수 간식·음료',
    nameKo: '차지티 (패왕차희 CHAGEE)',
    nameZh: '霸王茶姬(CHAGEE)',
    locationKo: '완다플라자 · 다위에청 1층',
    addressZh: '烟台芝罘万达广场 / 烟台大悦城',
    dayTag: 'Day 1 · Day 2',
    priceRange: '1잔 18~22위안 (약 3,800원)',
    indoorNote: '쇼핑몰 내부 입점 · 따뜻하게(热) 주문 가능',
    signatureItems: [
      { ko: '백아절현 (자스민 밀크티)', zh: '伯牙绝弦 (热 · 少糖)', note: '부동의 1위, 꼭 따뜻하게·덜 달게' },
      { ko: '계복란 (우롱 밀크티)', zh: '桂馥兰香', note: '은은한 차 향' },
    ],
    seniorNote: '타피오카 펄이 없어 목 넘김이 부드럽고, 따뜻한(热)·당도 30~50%(微糖/少糖)로 시키면 어르신도 아주 좋아하십니다.',
    coord: COORDS.wanda,
  },
  {
    id: 'g-tanghulu',
    category: 'snack',
    categoryLabel: '필수 간식·음료',
    nameKo: '겨울 과일 탕후루 & 산둥 지엔빙',
    nameZh: '老北京糖葫芦 & 山东煎饼',
    locationKo: '조양거리 · 완다몰 보행가',
    addressZh: '山东省烟台市芝罘区朝阳街',
    dayTag: 'Day 3 오후',
    priceRange: '8~18위안 (약 1,500~3,500원)',
    indoorNote: '자녀가 포장해 실내 카페에서 함께 즐기기',
    signatureItems: [
      { ko: '딸기·귤 탕후루', zh: '草莓/橘子糖葫芦', note: '치아 약하시면 껍질 얇은 딸기 추천' },
      { ko: '산둥 전병 지엔빙', zh: '山东杂粮煎饼', note: '고소하고 따뜻한 길거리 간식' },
      { ko: '헤이티(喜茶) 과일티', zh: '喜茶 多肉葡萄(热)', note: '다위에청·완다몰 내 입점' },
    ],
    seniorNote: '산사 열매 탕후루는 씨가 있고 단단하므로 장모님께는 부드러운 딸기나 따뜻한 지엔빙·헤이티 음료를 추천합니다.',
    coord: COORDS.chaoyang,
  },
  {
    id: 'g-wanda-mall',
    category: 'mall',
    categoryLabel: '대표 실내 쇼핑몰',
    nameKo: '즈푸 완다플라자 (万达广场)',
    nameZh: '烟台芝罘万达广场',
    locationKo: '호텔에서 디디 12분 (가장 편리)',
    addressZh: '山东省烟台市芝罘区西关南街6号',
    dayTag: 'Day 1 · Day 4',
    priceRange: '식사·쇼핑·마트 원스톱',
    indoorNote: '난방 쾌적 · 대형마트(기념품)·팝마트·맛집 밀집',
    signatureItems: [
      { ko: '대형마트 기념품 코너', zh: '超市特产区', note: '연태고량주·대추호두·사과칩' },
      { ko: '팝마트 & 라이프스타일 샵', zh: 'POP MART / 名创优品', note: '성인 자녀 쇼핑 만족' },
      { ko: '3층 식당가 (샤오차이위안·용가)', zh: '3层美食区', note: '선택지 풍부' },
    ],
    seniorNote: '바닥이 평탄하고 층간 엘리베이터가 넉넉해 5인 가족이 추운 날 가장 편하게 머물기 좋은 쇼핑몰입니다.',
    coord: COORDS.wanda,
  },
  {
    id: 'g-joycity-mall',
    category: 'mall',
    categoryLabel: '대표 실내 쇼핑몰',
    nameKo: '옌타이 다위에청 (Joy City)',
    nameZh: '烟台大悦城',
    locationKo: '바닷가 바로 앞 · 호텔에서 디디 13분',
    addressZh: '山东省烟台市芝罘区北马路150号',
    dayTag: 'Day 2',
    priceRange: '오션뷰 카페·브랜드 쇼핑',
    indoorNote: '실내 통창으로 겨울 옌타이 바다 전망 감상',
    signatureItems: [
      { ko: '오션뷰 실내 카페 & 라운지', zh: '海景咖啡厅', note: '추위 없이 바다 감상' },
      { ko: '희가덕 만두 & 헤이티', zh: '喜家德 & 喜茶', note: '실내 점심·티타임' },
      { ko: '진화상샤(振华商厦) 연계 쇼핑', zh: '振华商厦', note: '전통 백화점 선물 쇼핑' },
    ],
    seniorNote: '겨울 바다를 보고 싶지만 바닷바람이 걱정될 때 최고의 대안입니다. 실내에서 따뜻한 차와 함께 바다를 즐기세요.',
    coord: COORDS.joyCity,
  },
  {
    id: 'g-jinyue-spa',
    category: 'spa',
    categoryLabel: '실내 온천 · 마사지',
    nameKo: '진웨란팅 온천스파 (탕취안)',
    nameZh: '金悦兰亭温泉酒店',
    locationKo: '호텔에서 디디 9분 (초근접)',
    addressZh: '山东省烟台市芝罘区前进路9号',
    dayTag: 'Day 4 메인',
    priceRange: '입장 1인 100~160위안 (마사지 별도)',
    indoorNote: '온천 + 저온찜질 + 리클라이너 휴게홀 + 식당',
    signatureItems: [
      { ko: '실내 온천탕 & 저온 찜질방', zh: '室内温泉 & 汗蒸广场', note: '1월 추위 완벽 해소' },
      { ko: '가족 휴게 라운지 & 족욕', zh: '休息大厅 & 足疗SPA', note: '외투 벗고 반나절 휴식' },
    ],
    seniorNote: '5인 가족이 하루 동안 외투 벗고 가장 따뜻하게 쉴 수 있는 효도 1순위 장소입니다. 어르신은 미온탕·휴게홀 위주로 이용하세요.',
    coord: COORDS.jinyueSpa,
  },
];

export const CHINESE_CARDS: ChineseCard[] = [
  {
    id: 'card-hotel',
    group: 'taxi',
    groupLabel: '목적지 · 택시',
    titleKo: '우리 숙소로 가주세요 (리청 호텔)',
    zhMain: '请去 烟台高铁站南大街丽呈酒店',
    zhSub: '地址：山东省烟台市芝罘区只楚路147号',
    pinyinKo: '칭취 옌타이 까오티에짠 난다지에 리청 지우디엔 (즈추루 147호)',
    meaningKo: '리청 호텔(지부구 즈추루 147호)로 가주세요.',
    tip: '호텔 이름에 "남대가"가 들어가지만 실제 주소는 지부구 즈추루 147호이므로 아래 주소까지 꼭 함께 보여주세요.',
  },
  {
    id: 'card-airport',
    group: 'taxi',
    groupLabel: '목적지 · 택시',
    titleKo: '옌타이 공항 국제선 출발로 가주세요',
    zhMain: '请去 烟台蓬莱国际机场（国际出发）',
    zhSub: '我们有5个人和行李，请开一下后备箱，谢谢！',
    pinyinKo: '칭취 옌타이 펑라이 꾸어지 지창 (꾸어지 추파)',
    meaningKo: '옌타이 펑라이 국제공항 국제선 출발로 가주세요. 5명과 짐이 있으니 트렁크를 열어주세요.',
  },
  {
    id: 'card-wanda',
    group: 'taxi',
    groupLabel: '목적지 · 택시',
    titleKo: '즈푸 완다플라자 1번 문으로 가주세요',
    zhMain: '请去 烟台芝罘万达广场（1号门）',
    zhSub: '地址：芝罘区西关南街6号 · 车里有一位80岁老人，请在门口停一下',
    pinyinKo: '칭취 옌타이 즈푸 완다 꽝창 (이하오먼)',
    meaningKo: '즈푸 완다플라자 1번 문으로 가주세요. 80세 어르신이 계시니 정문 가까이 세워주세요.',
  },
  {
    id: 'card-joycity',
    group: 'taxi',
    groupLabel: '목적지 · 택시',
    titleKo: '옌타이 다위에청 (Joy City)로 가주세요',
    zhMain: '请去 烟台大悦城（正门）',
    zhSub: '地址：芝罘区北马路150号',
    pinyinKo: '칭취 옌타이 따위에청 (정먼)',
    meaningKo: '옌타이 다위에청 정문으로 가주세요.',
  },
  {
    id: 'card-changyu',
    group: 'taxi',
    groupLabel: '목적지 · 택시',
    titleKo: '장유 와인문화박물관으로 가주세요',
    zhMain: '请去 张裕酒文化博物馆',
    zhSub: '地址：芝罘区大马路56号',
    pinyinKo: '칭취 짱위 지우원화 보우관',
    meaningKo: '장유 와인문화박물관(다마루 56호)으로 가주세요.',
  },
  {
    id: 'card-wharf',
    group: 'taxi',
    groupLabel: '목적지 · 택시',
    titleKo: '해창 어인부두 평지 정문으로 가주세요',
    zhMain: '请去 烟台海昌渔人码头（正门平路入口）',
    zhSub: '地址：莱山区滨海中路45号 · 有80岁老人，请停在离海边平路最近的地方',
    pinyinKo: '칭취 옌타이 하이창 위런마터우 (정먼 핑루 루커우)',
    meaningKo: '연태 해창 어인부두 정문으로 가주세요. 80세 어르신이 계시니 바닷가 평지 입구 가장 가까운 곳에 세워주세요.',
  },
  {
    id: 'card-jipin',
    group: 'taxi',
    groupLabel: '목적지 · 택시',
    titleKo: '집품선만 해산물 뷔페 (진화상샤 서구 8층)',
    zhMain: '请去 振华商厦西区（集品鲜湾海鲜自助8层）',
    zhSub: '地址：烟台市芝罘区西大街18号 振华商厦西区门口',
    pinyinKo: '칭취 쩐화상샤 시취 (지핀시엔완 하이시엔 쯔주 8층)',
    meaningKo: '진화상샤 백화점 서구 입구(8층 집품선만 해산물 뷔페)로 가주세요.',
  },
  {
    id: 'card-lishi',
    group: 'restaurant',
    groupLabel: '식당 주문',
    titleKo: '이씨거다탕 · 개불덮밥 & 해물 수제비탕 주문',
    zhMain: '请去 李氏疙瘩汤(烟台山店) / 我们要点 海肠捞饭、海鲜疙瘩汤！',
    zhSub: '地址：芝罘区阜民街25-1号 · 老人吃，海肠请切小块软一点，不要辣',
    pinyinKo: '리쓰 거다탕 / 하이창 라오판(개불덮밥), 하이시엔 거다탕(해물 수제비탕) 주세요!',
    meaningKo: '이씨거다탕 옌타이산점으로 가주세요. 개불덮밥과 해물 거다탕을 주문하고 싶습니다. 어르신이 드실 거라 개불을 잘게 썰어 부드럽고 안 맵게 해주세요.',
    tip: '택시 탈 때도, 식당에 들어가 메뉴 주문할 때도 이 카드 한 장으로 바로 해결됩니다.',
  },
  {
    id: 'card-jinyue',
    group: 'taxi',
    groupLabel: '목적지 · 택시',
    titleKo: '진웨란팅 온천스파로 가주세요',
    zhMain: '请去 金悦兰亭温泉酒店',
    zhSub: '地址：芝罘区前进路9号',
    pinyinKo: '칭취 진위에란팅 원취안 지우디엔',
    meaningKo: '진웨란팅 온천호텔(지부구 첸진루 9호)로 가주세요.',
  },
  {
    id: 'card-no-cilantro',
    group: 'restaurant',
    groupLabel: '식당 주문',
    titleKo: '고수 빼주시고, 향신료 약하게 해주세요',
    zhMain: '请不要放香菜，不要太辣，少放香料！',
    zhSub: '我们有80岁老人，请做得清淡、软一点，谢谢。',
    pinyinKo: '칭 부야오 팡 샹차이, 부야오 타이 라, 샤오팡 샹랴오',
    meaningKo: '고수(샹차이)를 빼주시고, 맵지 않고 향신료를 적게 넣어주세요. 80세 어르신이 계시니 담백하고 부드럽게 부탁드립니다.',
  },
  {
    id: 'card-mild-warm',
    group: 'restaurant',
    groupLabel: '식당 주문',
    titleKo: '따뜻한 물 & 5인 편안한 좌석 부탁드려요',
    zhMain: '我们一共5个人，有一位80岁老人',
    zhSub: '请给我们安排暖和舒服的座位，再给我们一壶温开水，谢谢！',
    pinyinKo: '워먼 이꽁 우거런, 여우 이웨이 빠스쑤이 라오런. 게이 워먼 원카이쉐이',
    meaningKo: '총 5명이고 80세 어르신이 계십니다. 따뜻하고 편안한 자리와 따뜻한 물 한 주전자 부탁드립니다.',
  },
  {
    id: 'card-chagee-order',
    group: 'restaurant',
    groupLabel: '식당 주문',
    titleKo: '밀크티/음료 따뜻하고 덜 달게 주세요',
    zhMain: '请做热的，少糖（微糖），不要冰！',
    zhSub: '推荐的招牌奶茶来几杯，谢谢。',
    pinyinKo: '칭 쭤 러더, 샤오탕(웨이탕), 부야오 빙!',
    meaningKo: '따뜻하게(热), 덜 달게(少糖), 얼음 없이 만들어 주세요!',
  },
  {
    id: 'card-massage-gentle',
    group: 'spa',
    groupLabel: '마사지 · 온천',
    titleKo: '어르신이니 아주 부드럽고 약하게 해주세요',
    zhMain: '这位是80岁的老人，请按得轻一点！',
    zhSub: '不要太重，避开骨头和腰部，以放松舒缓为主，谢谢。',
    pinyinKo: '쩌웨이 스 빠스쑤이 라오런, 칭 안더 칭이디엔!',
    meaningKo: '이분은 80세 어르신이니 아주 가볍고 부드럽게 마사지해 주세요. 뼈와 허리는 세게 누르지 말아 주세요.',
    tip: '마사지 중에도 조금 세면 "칭이디엔(轻一点, 약하게)"이라고 말씀하시면 바로 조절해 줍니다.',
  },
  {
    id: 'card-senior-care',
    group: 'senior',
    groupLabel: '어르신 배려',
    titleKo: '5명 탑승 · 80세 어르신 천천히 승하차해요',
    zhMain: '车里有80岁老人，上下车慢一点，谢谢您！',
    zhSub: '请帮忙开一下暖气，开平稳一点。',
    pinyinKo: '처 리 여우 빠스쑤이 라오런, 샹샤처 만이디엔, 시에시에닌!',
    meaningKo: '80세 어르신이 함께 타시니 천천히 승하차하겠습니다. 히터를 켜주시고 부드럽게 운전해 주세요. 감사합니다!',
  },
];
