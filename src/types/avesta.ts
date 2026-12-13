export interface TargetPlatform {
  id: string;
  name: string;
  domain: string;
}

export const TARGET_PLATFORMS: TargetPlatform[] = [
  { id: 'sheypoor', name: 'شیپور', domain: 'sheypoor.com' },
  { id: 'istgah', name: 'ایستگاه', domain: 'istgah.com' },
  { id: 'niazrooz', name: 'نیاز روز', domain: 'niazrooz.com' },
  { id: 'parscenter', name: 'پارس سنتر', domain: 'parscenter.com' },
  { id: 'niazpardaz', name: 'نیازپرداز', domain: 'niazpardaz.com' },
  { id: 'agahi24', name: 'آگهی ۲۴', domain: 'agahi24.com' },
  { id: 'rahnama', name: 'نیازمندی‌های همشهری / راهنما', domain: 'rahnama.com' },
  { id: 'iranagahi', name: 'ایران آگهی', domain: 'iranagahi.com' },
  { id: 'tehranniaz', name: 'تهران نیاز', domain: 'tehranniaz.com' },
  { id: 'darjagahi', name: 'درج آگهی', domain: 'darjagahi.com' },
  { id: 'irantejarat', name: 'ایران تجارت', domain: 'irantejarat.com' },
  { id: 'iran-sanat', name: 'مرجع صنعت', domain: 'iran-sanat.com' },
  { id: 'avval', name: 'کتاب اول', domain: 'avval.ir' },
  { id: 'shahresanat', name: 'شهر صنعت', domain: 'shahresanat.com' },
  { id: 'iransuppliers', name: 'بازارچه صنعتی ایران', domain: 'iransuppliers.com' },
  { id: 'bama', name: 'باما', domain: 'bama.ir' },
  { id: 'iraniancar', name: 'ایرانیان کار', domain: 'iraniancar.com' },
  { id: 'tarabarnet', name: 'ترابرنت', domain: 'tarabarnet.ir' },
  { id: 'basalam', name: 'باسلام', domain: 'basalam.com' },
  { id: 'emalls', name: 'ایمالز', domain: 'emalls.ir' },
];

export type AvailabilityStatus = 'موجود' | 'استعلام موجودی' | 'سفارشی';

export interface SearchResultItem {
  id: string;
  title: string;
  phoneNumbers: string[];
  priceText: string;
  priceNumeric: number | null;
  sellerName: string;
  city: string;
  availability: AvailabilityStatus;
  specsSummary: string;
  sourceDomain: string;
  sourceName: string;
  sourceUrl: string;
  imageUrl: string | null;
  publishedAtText: string;
  orderIndex: number;
}

export interface GroundingReference {
  title: string;
  uri: string;
}

export interface SearchExecutionResponse {
  query: string;
  category?: string;
  summary: string;
  results: SearchResultItem[];
  groundingReferences: GroundingReference[];
  platformsScanned: number;
  phonesCount: number;
  executedAtIso: string;
}

export interface SavedReport {
  id: string;
  ownerId: string;
  query: string;
  category?: string;
  totalResults: number;
  phonesCount: number;
  platformsScanned: number;
  summary: string;
  results: SearchResultItem[];
  createdAtMs: number;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  totalSearches: number;
  totalPhonesFound: number;
  createdAtMs: number;
  updatedAtMs: number;
}

export type SortMode = 'price_asc' | 'price_desc' | 'newest' | 'source';

export type NavTab = 'dashboard' | 'scanner' | 'history' | 'settings';
