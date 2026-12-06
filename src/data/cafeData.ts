export type MenuCategory = 'signature' | 'seasonal' | 'beans';

export type TempOption = 'HOT' | 'ICE';

export interface MenuItem {
  id: string;
  name: string;
  englishName: string;
  category: MenuCategory;
  price: number;
  boardPrice?: string;
  beanOrigin?: string;
  description: string;
  temps: TempOption[];
  defaultTemp: TempOption;
  featuredOnBoard?: boolean;
  allowExtraShot?: boolean;
  allowSyrup?: boolean;
  grindOptions?: string[];
}

export interface CafePhoto {
  id: string;
  src: string;
  title: string;
  caption: string;
}

export const CAFE_INFO = {
  name: '계동 107',
  englishName: 'COFFEE ROASTERS',
  address: '서울특별시 종로구 창덕궁1길 41, 1층',
  neighborhood: '북촌 · 계동길 · 창덕궁 돌담길 앞',
  hours: '매일 08:30 – 20:00',
  weekendHours: '주말 · 공휴일 09:30 – 20:30',
  phone: '02-741-0107',
  smsPhone: '010 3480 9198',
  smsPhoneRaw: '01034809198',
  takeoutNote: '전 메뉴 테이크아웃 및 매장 픽업 가능',
};

export const MENU_ITEMS: MenuItem[] = [
  {
    id: 'americano',
    name: '아메리카노',
    englishName: 'Americano',
    category: 'signature',
    price: 2500,
    boardPrice: '2.5',
    beanOrigin: '과테말라 + 콜롬비아',
    description:
      '두 가지 원두를 배합했습니다. 3개의 화산 사이에서 재배되는 과테말라의 스모키한 향과 쌉쌀달콤한 맛, 수프리모급 최고등급 콜롬비아의 초콜릿 향과 은은한 산미가 일품입니다.',
    temps: ['HOT', 'ICE'],
    defaultTemp: 'ICE',
    featuredOnBoard: true,
    allowExtraShot: true,
    allowSyrup: true,
  },
  {
    id: 'cafe-latte',
    name: '카페 라떼',
    englishName: 'Cafe Latte',
    category: 'signature',
    price: 3000,
    boardPrice: '3.0',
    beanOrigin: '에티오피아 + 콜롬비아',
    description:
      '에티오피아와 콜롬비아 원두 블렌드 베이스입니다. 산미가 높지 않으면서도 묵직한 바디감과 고소한 우유가 부드럽게 어우러집니다.',
    temps: ['HOT', 'ICE'],
    defaultTemp: 'HOT',
    featuredOnBoard: true,
    allowExtraShot: true,
    allowSyrup: true,
  },
  {
    id: 'mayak-coffee',
    name: '마약 커피',
    englishName: 'House Sweet Coffee',
    category: 'signature',
    price: 2500,
    boardPrice: '2.5',
    beanOrigin: '계동 107 시그니처 레시피',
    description:
      '마약이 들어갔는지 물으셔도, 말씀드릴 수 없습니다. 다만, 달고 맛있습니다.',
    temps: ['ICE', 'HOT'],
    defaultTemp: 'ICE',
    featuredOnBoard: true,
    allowExtraShot: true,
    allowSyrup: false,
  },
  {
    id: 'strawberry-latte',
    name: '생딸기 라떼',
    englishName: 'Strawberry Latte',
    category: 'seasonal',
    price: 4500,
    beanOrigin: '계절 한정 과일 라떼',
    description:
      '신선한 딸기 과육이 듬뿍 담긴 수제 베이스에 부드러운 우유를 더한 계동 107 인기 시즌 음료입니다.',
    temps: ['ICE'],
    defaultTemp: 'ICE',
    allowExtraShot: false,
    allowSyrup: false,
  },
  {
    id: 'tangerine-tea',
    name: '제주 서귀포 감귤차',
    englishName: 'Seogwipo Tangerine Tea',
    category: 'seasonal',
    price: 4000,
    beanOrigin: '제주 서귀포 직송 감귤',
    description:
      '서귀포 햇살을 머금은 달콤하고 향긋한 감귤을 정성껏 담아낸 상큼한 과일차입니다.',
    temps: ['HOT', 'ICE'],
    defaultTemp: 'HOT',
    allowExtraShot: false,
    allowSyrup: false,
  },
  {
    id: 'apple-cinnamon-tea',
    name: '애플 시나몬 티',
    englishName: 'Apple Cinnamon Tea',
    category: 'seasonal',
    price: 4000,
    beanOrigin: '과일 블렌드 티',
    description:
      '아삭한 사과의 은은한 단맛과 계피의 포근한 향이 조화를 이루어 계절에 관계없이 즐기기 좋습니다.',
    temps: ['HOT', 'ICE'],
    defaultTemp: 'HOT',
    allowExtraShot: false,
    allowSyrup: false,
  },
  {
    id: 'grapefruit-tea',
    name: '자몽차',
    englishName: 'Grapefruit Tea',
    category: 'seasonal',
    price: 4000,
    beanOrigin: '수제 자몽 과육 티',
    description:
      '자몽 본연의 쌉싸름한 풍미와 깔끔한 단맛이 입안을 상쾌하게 채워주는 티 메뉴입니다.',
    temps: ['HOT', 'ICE'],
    defaultTemp: 'ICE',
    allowExtraShot: false,
    allowSyrup: false,
  },
  {
    id: 'coffee-gift-200g',
    name: '계동 107 블렌드 원두 (200g)',
    englishName: 'Coffee Gift 200g',
    category: 'beans',
    price: 13000,
    beanOrigin: '과테말라 · 콜롬비아 · 에티오피아',
    description:
      '매장에서 직접 선별하고 로스팅한 하우스 블렌드 원두입니다. 선물용 패키지 또는 가정용 드립으로 추천합니다.',
    temps: ['HOT'],
    defaultTemp: 'HOT',
    grindOptions: ['홀빈 (분쇄 안 함)', '핸드드립용', '모카포트 / 에스프레소용'],
  },
];

export const CAFE_PHOTOS: CafePhoto[] = [
  {
    id: 'storefront',
    src: '/assets/aistudio/20261206_113238_8cb05e9a.jpg',
    title: '계동 107 외관',
    caption: '창덕궁1길 골목 어귀, 화이트 파사드와 골드 레터링',
  },
  {
    id: 'barista-counter',
    src: '/assets/aistudio/1796528831152_880a6a55.jpg',
    title: '로스터리 바 전경',
    caption: '원목 메뉴판 아래 갓 볶은 원두 그라인더와 시럽 바',
  },
  {
    id: 'woodboard',
    src: '/assets/aistudio/20261206_113247_303315be.jpg',
    title: '원목 시그니처 메뉴판',
    caption: '아메리카노 · 카페 라떼 · 마약 커피 원두 블렌드 보드',
  },
  {
    id: 'counter',
    src: '/assets/aistudio/20261206_113220_46f3d606.jpg',
    title: '에스프레소 바',
    caption: '계동 107 시그니처 슬리브 컵과 테이크아웃 바',
  },
  {
    id: 'mural-lamp',
    src: '/assets/aistudio/20261206_113204_72f45732.jpg',
    title: '그린 램프 코너',
    caption: '에메랄드 뱅커스 램프와 핸드 드로잉 벽화 자리',
  },
];

export const SYRUP_OPTIONS = [
  { id: 'none', label: '시럽 없음', price: 0 },
  { id: 'vanilla', label: '바닐라 시럽', price: 500 },
  { id: 'hazelnut', label: '헤이즐넛 시럽', price: 500 },
  { id: 'caramel', label: '카라멜 시럽', price: 500 },
];
