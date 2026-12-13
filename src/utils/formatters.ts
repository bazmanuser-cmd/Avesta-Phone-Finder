import { SearchResultItem, SortMode } from '../types/avesta';

export function formatNumberFa(value: number): string {
  return new Intl.NumberFormat('fa-IR').format(value);
}

export function formatDateFa(ms: number): string {
  try {
    return new Intl.DateTimeFormat('fa-IR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(ms));
  } catch {
    return 'تاریخ نامشخص';
  }
}

export function formatPhoneDisplay(phone: string): string {
  const clean = phone.replace(/[^\d+]/g, '');
  if (clean.startsWith('09') && clean.length === 11) {
    return `${clean.slice(0, 4)} ${clean.slice(4, 7)} ${clean.slice(7)}`;
  }
  if (clean.startsWith('0') && clean.length === 11) {
    return `${clean.slice(0, 3)} ${clean.slice(3, 7)} ${clean.slice(7)}`;
  }
  return clean;
}

export function sortSearchResults(
  items: SearchResultItem[],
  mode: SortMode
): SearchResultItem[] {
  const copy = [...items];

  switch (mode) {
    case 'price_asc':
      return copy.sort((a, b) => {
        const aHas = typeof a.priceNumeric === 'number' && a.priceNumeric > 0;
        const bHas = typeof b.priceNumeric === 'number' && b.priceNumeric > 0;
        if (aHas && bHas) {
          return (a.priceNumeric as number) - (b.priceNumeric as number);
        }
        if (aHas) return -1;
        if (bHas) return 1;
        return (a.orderIndex ?? 0) - (b.orderIndex ?? 0);
      });

    case 'price_desc':
      return copy.sort((a, b) => {
        const aHas = typeof a.priceNumeric === 'number' && a.priceNumeric > 0;
        const bHas = typeof b.priceNumeric === 'number' && b.priceNumeric > 0;
        if (aHas && bHas) {
          return (b.priceNumeric as number) - (a.priceNumeric as number);
        }
        if (aHas) return -1;
        if (bHas) return 1;
        return (a.orderIndex ?? 0) - (b.orderIndex ?? 0);
      });

    case 'source':
      return copy.sort((a, b) =>
        (a.sourceName || a.sourceDomain).localeCompare(b.sourceName || b.sourceDomain, 'fa')
      );

    case 'newest':
    default:
      return copy.sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0));
  }
}
