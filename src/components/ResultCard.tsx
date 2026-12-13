import React, { useState } from 'react';
import {
  Phone,
  Copy,
  Check,
  ExternalLink,
  MapPin,
  Store,
  PackageCheck,
} from 'lucide-react';
import { SearchResultItem } from '../types/avesta';
import { formatPhoneDisplay } from '../utils/formatters';

interface ResultCardProps {
  item: SearchResultItem;
}

const FALLBACK_IMAGE = '/src/assets/images/fallback_machinery_part_1797165366261.jpg';

export const ResultCard: React.FC<ResultCardProps> = ({ item }) => {
  const [imgSrc, setImgSrc] = useState<string>(item.imageUrl || FALLBACK_IMAGE);
  const [copiedPhone, setCopiedPhone] = useState<string | null>(null);

  const handleCopy = async (phone: string) => {
    try {
      await navigator.clipboard.writeText(phone);
      setCopiedPhone(phone);
      setTimeout(() => setCopiedPhone((curr) => (curr === phone ? null : curr)), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const hasPrice = typeof item.priceNumeric === 'number' && item.priceNumeric > 0;

  return (
    <article className="rounded-2xl border border-slate-200 dark:border-slate-800 glass-surface overflow-hidden shadow-sm hover:border-amber-500/40 dark:hover:border-amber-500/40 transition-colors flex flex-col">
      {/* Product Preview Image */}
      <div className="relative aspect-[16/9] bg-slate-200 dark:bg-slate-900 overflow-hidden">
        <img
          src={imgSrc}
          alt={item.title}
          referrerPolicy="no-referrer"
          onError={() => {
            if (imgSrc !== FALLBACK_IMAGE) {
              setImgSrc(FALLBACK_IMAGE);
            }
          }}
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-slate-950/80 via-slate-950/30 to-transparent pointer-events-none" />
        <div className="absolute bottom-3 right-3 left-3 flex items-center justify-between gap-2 text-xs text-white">
          <span className="font-semibold truncate">{item.sourceName}</span>
          <span className="text-slate-200 shrink-0">{item.publishedAtText}</span>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-5 flex-1 flex flex-col gap-4">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug mb-2 [text-wrap:balance]">
            {item.title}
          </h3>
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
            <span className="inline-flex items-center gap-1">
              <Store className="h-3.5 w-3.5 text-slate-400" />
              <span>{item.sellerName}</span>
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-slate-400" />
              <span>{item.city}</span>
            </span>
            <span aria-hidden="true">·</span>
            <span
              className={`inline-flex items-center gap-1 font-medium ${
                item.availability === 'موجود'
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-amber-600 dark:text-amber-400'
              }`}
            >
              <PackageCheck className="h-3.5 w-3.5" />
              <span>{item.availability}</span>
            </span>
          </div>
        </div>

        {/* Price Row */}
        <div className="py-2.5 px-3.5 rounded-xl bg-slate-100/80 dark:bg-slate-900/80 border border-slate-200/70 dark:border-slate-800/80 flex items-center justify-between gap-2">
          <span className="text-xs text-slate-500 dark:text-slate-400">قیمت درج‌شده</span>
          <span
            className={`text-sm font-extrabold tabular-nums ${
              hasPrice
                ? 'text-slate-900 dark:text-white'
                : 'text-amber-700 dark:text-amber-400 font-semibold'
            }`}
          >
            {item.priceText}
          </span>
        </div>

        {/* Specs Summary */}
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
          {item.specsSummary}
        </p>

        {/* Extracted Phone Numbers */}
        <div className="mt-auto space-y-2 pt-2 border-t border-slate-200/70 dark:border-slate-800">
          {item.phoneNumbers.map((phone) => {
            const cleanTel = phone.replace(/[^\d+]/g, '');
            const isCopied = copiedPhone === phone;
            return (
              <div
                key={phone}
                className="flex items-center justify-between gap-2 rounded-xl bg-amber-500/10 dark:bg-amber-500/15 border border-amber-500/25 px-3 py-2"
              >
                <span
                  dir="ltr"
                  className="font-mono-nums text-sm font-bold text-amber-800 dark:text-amber-300 tracking-wide"
                >
                  {formatPhoneDisplay(cleanTel)}
                </span>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleCopy(cleanTel)}
                    className="inline-flex items-center gap-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {isCopied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                        <span>کپی شد</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>کپی شماره</span>
                      </>
                    )}
                  </button>

                  <a
                    href={`tel:${cleanTel}`}
                    className="inline-flex items-center gap-1 rounded-lg bg-amber-600 hover:bg-amber-700 px-2.5 py-1.5 text-xs font-semibold text-white transition-colors whitespace-nowrap"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    <span>تماس مستقیم</span>
                  </a>
                </div>
              </div>
            );
          })}

          <a
            href={item.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/60 hover:bg-slate-100 dark:hover:bg-slate-800 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors"
          >
            <span>باز کردن صفحه اصلی آگهی ({item.sourceDomain})</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </article>
  );
};
