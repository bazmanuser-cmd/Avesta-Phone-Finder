import express, { Request, Response, NextFunction } from 'express';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import {
  TARGET_PLATFORMS,
  SearchResultItem,
  GroundingReference,
  AvailabilityStatus,
} from './src/types/avesta.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface FirebaseClientConfig {
  apiKey?: string;
  projectId?: string;
}

function loadFirebaseConfig(): FirebaseClientConfig {
  try {
    const configPath = path.resolve(__dirname, 'firebase-applet-config.json');
    if (fs.existsSync(configPath)) {
      return JSON.parse(fs.readFileSync(configPath, 'utf-8')) as FirebaseClientConfig;
    }
  } catch {
    // Ignore parse failures and fall back to empty config
  }
  return {};
}

const firebaseConfig = loadFirebaseConfig();

interface AuthenticatedRequest extends Request {
  uid?: string;
  userEmail?: string;
}

async function verifyFirebaseAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'لطفاً ابتدا وارد حساب کاربری خود شوید.' });
    return;
  }

  const idToken = authHeader.slice(7).trim();
  if (!idToken || idToken.length > 4096) {
    res.status(401).json({ error: 'نشست کاربری نامعتبر است.' });
    return;
  }

  if (!firebaseConfig.apiKey) {
    res.status(500).json({ error: 'پیکربندی احراز هویت یافت نشد.' });
    return;
  }

  try {
    const verifyRes = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(firebaseConfig.apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      }
    );

    if (!verifyRes.ok) {
      res.status(401).json({ error: 'اعتبار ورود شما منقضی شده است. لطفاً مجدداً وارد شوید.' });
      return;
    }

    const payload = (await verifyRes.json()) as {
      users?: Array<{ localId?: string; email?: string }>;
    };
    const user = payload.users?.[0];
    if (!user?.localId) {
      res.status(401).json({ error: 'کاربر احراز هویت نشد.' });
      return;
    }

    req.uid = user.localId;
    req.userEmail = user.email ?? '';
    next();
  } catch {
    res.status(503).json({ error: 'خطا در بررسی اعتبار حساب کاربری.' });
  }
}

function toAsciiDigits(input: string): string {
  const persian = '۰۱۲۳۴۵۶۷۸۹';
  const arabic = '٠١٢٣٤٥٦٧٨٩';
  return input
    .replace(/[۰-۹]/g, (d) => String(persian.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String(arabic.indexOf(d)));
}

function sanitizeHttpUrl(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
  } catch {
    return null;
  }
  return null;
}

function normalizePhoneNumbers(rawList: unknown): string[] {
  const items = Array.isArray(rawList)
    ? rawList
    : typeof rawList === 'string'
      ? [rawList]
      : [];
  const seen = new Set<string>();
  const cleaned: string[] = [];

  for (const entry of items) {
    if (typeof entry !== 'string') continue;
    const ascii = toAsciiDigits(entry).replace(/[^\d+]/g, '');
    if (ascii.length >= 7 && ascii.length <= 15 && !seen.has(ascii)) {
      seen.add(ascii);
      cleaned.push(ascii);
    }
  }
  return cleaned;
}

function parsePriceNumeric(rawNumeric: unknown, priceText: string): number | null {
  if (typeof rawNumeric === 'number' && Number.isFinite(rawNumeric) && rawNumeric > 0) {
    return Math.round(rawNumeric);
  }
  const ascii = toAsciiDigits(priceText).replace(/[,،.\s]/g, '');
  const match = ascii.match(/(\d{4,15})/);
  if (!match) return null;
  const num = Number(match[1]);
  if (!Number.isFinite(num) || num <= 0) return null;
  if (priceText.includes('ریال')) {
    return Math.round(num / 10);
  }
  if (priceText.includes('میلیارد')) {
    return Math.round(num * 1_000_000_000);
  }
  if (priceText.includes('میلیون')) {
    return Math.round(num * 1_000_000);
  }
  return num;
}

function extractDomain(urlStr: string, fallbackDomain?: string): string {
  try {
    const u = new URL(urlStr);
    return u.hostname.replace(/^www\./, '');
  } catch {
    return (fallbackDomain || 'web').replace(/^www\./, '');
  }
}

function mapPlatformPersianName(domain: string): string {
  const found = TARGET_PLATFORMS.find(
    (p) => domain === p.domain || domain.endsWith(`.${p.domain}`)
  );
  return found ? found.name : domain;
}

function parseJsonFromGeminiText(text: string): {
  summary?: string;
  results?: Array<Record<string, unknown>>;
} {
  const trimmed = text.trim();
  if (!trimmed) return {};

  const codeFenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = codeFenceMatch ? codeFenceMatch[1].trim() : trimmed;

  const firstBrace = candidate.indexOf('{');
  const lastBrace = candidate.lastIndexOf('}');
  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
    return {};
  }

  try {
    return JSON.parse(candidate.slice(firstBrace, lastBrace + 1)) as {
      summary?: string;
      results?: Array<Record<string, unknown>>;
    };
  } catch {
    return {};
  }
}

function formatGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('API_KEY_INVALID') || raw.includes('API key not valid')) {
    return {
      status: 400,
      message: 'کلید API جمنای نامعتبر است. لطفاً کلید خود را در بخش تنظیمات حساب بررسی کنید.',
    };
  }
  if (raw.includes('PERMISSION_DENIED') || raw.includes('403')) {
    return {
      status: 403,
      message: 'دسترسی کلید API جمنای رد شد. لطفاً مجوزهای کلید را در تنظیمات بررسی کنید.',
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      status: 429,
      message: 'سهمیه کلید API جمنای به پایان رسیده است. کمی بعد دوباره تلاش کنید یا کلید دیگری وارد کنید.',
    };
  }
  return {
    status: 502,
    message: `خطا در ارتباط با موتور جست‌وجوی جمنای: ${raw.slice(0, 180)}`,
  };
}

function resolveApiKey(req: Request): string {
  const headerKey =
    typeof req.headers['x-gemini-api-key'] === 'string'
      ? req.headers['x-gemini-api-key'].trim()
      : '';
  return headerKey || process.env.GEMINI_API_KEY || '';
}

function buildSearchPrompt(query: string, category: string | undefined, domains: string[], batchLabel: string): string {
  const domainListStr = domains.map((d) => `site:${d}`).join(' OR ');
  const categoryLine = category && category.trim() ? `دسته‌بندی مدنظر: ${category.trim()}` : '';

  return `تو یک موتور استخراج هوشمند اطلاعات آگهی‌ها و فروشندگان واقعی کالا و ماشین‌آلات در ایران هستی (${batchLabel}).
هدف: جست‌وجوی عمیق در کل اینترنت ایران و به‌صورت ویژه در این پلتفرم‌ها:
${domains.join('، ')}
برای عبارت جست‌وجوی کاربر: «${query}»
${categoryLine}

الزامات بسیار مهم:
1. حتماً با ابزار Google Search جست‌وجو کن (از جمله ترکیبی از عبارت «${query}» به همراه کلمات «قیمت»، «فروش»، «شماره تماس»، «تلفن»، و دامنه‌های ${domainListStr} و همچنین نتایج عمومی وب ایران).
2. فقط آگهی‌ها و صفحاتی را استخراج کن که شماره تماس صریح (موبایل 09xx یا تلفن ثابت با پیش‌شماره مثل 021، 031 و غیره) در نتایج جست‌وجو یا متن صفحه آگهی آن‌ها موجود است. به هیچ وجه شماره تلفن جعلی یا فرضی نساز!
3. حداکثر نتایج واقعی و معتبر را تا سقف ۱۸ مورد از این دسته استخراج کن.
4. برای هر آگهی:
   - title: عنوان دقیق محصول یا آگهی به فارسی
   - phoneNumbers: آرایه‌ای از شماره‌های تماس واقعی استخراج‌شده (فقط ارقام انگلیسی مثلاً ["09121234567", "02155667788"])
   - priceText: قیمت درج‌شده در آگهی (مثلاً "۴,۵۰۰,۰۰۰,۰۰۰ تومان" یا اگر قیمتی درج نشده دقیقاً بنویس "توافقی / تماس بگیرید")
   - priceNumeric: عدد صحیح قیمت به تومان (مثلاً 4500000000) یا null اگر توافقی/نامشخص است
   - sellerName: نام فروشنده، شرکت یا فروشگاه (اگر مشخص نیست "فروشنده معتبر")
   - city: نام شهر یا استان (مثلاً "تهران"، "اصفهان" یا "ایران")
   - availability: یکی از سه مقدار دقیق "موجود" یا "استعلام موجودی" یا "سفارشی"
   - specsSummary: خلاصه فنی و توضیحات کاربردی آگهی در ۱ تا ۲ جمله کوتاه فارسی
   - sourceDomain: دامنه منبع (مثلاً "sheypoor.com" یا "bama.ir")
   - sourceUrl: آدرس کامل صفحه آگهی یا مرجع یافت‌شده (https://...)
   - imageUrl: اگر آدرس تصویر واقعی محصول از نتایج جست‌وجو در دسترس بود قرار بده، در غیر این صورت null بگذار
   - publishedAtText: تاریخ یا وضعیت انتشار آگهی (مثلاً "اخیر" یا تاریخ ذکر شده)

خروجی را **فقط و فقط** در قالب یک آبجکت JSON استاندارد داخل بلوک \`\`\`json ... \`\`\` برگردان:
\`\`\`json
{
  "summary": "یک خلاصه ۲ جمله‌ای فارسی از وضعیت بازار، بازه قیمتی و منابع یافت‌شده برای این محصول.",
  "results": [
    {
      "title": "...",
      "phoneNumbers": ["0912..."],
      "priceText": "...",
      "priceNumeric": 150000000,
      "sellerName": "...",
      "city": "...",
      "availability": "موجود",
      "specsSummary": "...",
      "sourceDomain": "...",
      "sourceUrl": "https://...",
      "imageUrl": null,
      "publishedAtText": "..."
    }
  ]
}
\`\`\``;
}

async function runSingleGroundedPass(
  ai: GoogleGenAI,
  query: string,
  category: string | undefined,
  domains: string[],
  batchLabel: string
): Promise<{
  summary: string;
  items: Array<Record<string, unknown>>;
  groundingRefs: GroundingReference[];
}> {
  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: buildSearchPrompt(query, category, domains, batchLabel),
    config: {
      tools: [{ googleSearch: {} }],
    },
  });

  const parsed = parseJsonFromGeminiText(response.text ?? '');
  const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
  const groundingRefs: GroundingReference[] = [];

  for (const chunk of chunks) {
    const uri = sanitizeHttpUrl(chunk.web?.uri);
    const title = typeof chunk.web?.title === 'string' ? chunk.web.title.trim() : '';
    if (uri) {
      groundingRefs.push({ uri, title: title || extractDomain(uri) });
    }
  }

  return {
    summary: typeof parsed.summary === 'string' ? parsed.summary.trim() : '',
    items: Array.isArray(parsed.results) ? parsed.results : [],
    groundingRefs,
  };
}

async function createServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.get(
    '/api/gemini/status',
    verifyFirebaseAuth,
    (_req: AuthenticatedRequest, res: Response) => {
      res.json({
        hasServerKey: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim().length > 10),
        model: 'gemini-4-hydrogen',
      });
    }
  );

  app.post(
    '/api/gemini/test-key',
    verifyFirebaseAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      const bodyKey = typeof req.body?.apiKey === 'string' ? req.body.apiKey.trim() : '';
      const useServerFallback = Boolean(req.body?.useServerFallback);
      const apiKey = bodyKey || (useServerFallback ? (process.env.GEMINI_API_KEY || '') : '');

      if (!apiKey) {
        res.status(400).json({
          valid: false,
          error: 'کلید API وارد نشده و کلید پیش‌فرض سرور نیز تنظیم نشده است.',
        });
        return;
      }

      try {
        const ai = new GoogleGenAI({
          apiKey,
          httpOptions: {
            headers: {
              'User-Agent': 'aistudio-build',
            },
          },
        });

        await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: 'Reply with OK.',
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          },
        });

        res.json({
          valid: true,
          model: 'gemini-4-hydrogen',
          message: 'اتصال با موفقیت برقرار شد و کلید API معتبر است.',
        });
      } catch (err) {
        const formatted = formatGeminiError(err);
        res.status(formatted.status).json({
          valid: false,
          error: formatted.message,
        });
      }
    }
  );

  app.post(
    '/api/gemini/search',
    verifyFirebaseAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      const rawQuery = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
      const rawCategory = typeof req.body?.category === 'string' ? req.body.category.trim() : undefined;

      if (!rawQuery || rawQuery.length > 200) {
        res.status(400).json({
          error: 'لطفاً نام محصول، دستگاه یا قطعه را (حداکثر ۲۰۰ کاراکتر) وارد کنید.',
        });
        return;
      }

      const apiKey = resolveApiKey(req);
      if (!apiKey) {
        res.status(400).json({
          error:
            'کلید API جمنای تنظیم نشده است. لطفاً از بخش «تنظیمات حساب» کلید API خود را وارد و ذخیره کنید.',
        });
        return;
      }

      try {
        const ai = new GoogleGenAI({
          apiKey,
          httpOptions: {
            headers: {
              'User-Agent': 'aistudio-build',
            },
          },
        });

        const passADomains = TARGET_PLATFORMS.slice(0, 10).map((p) => p.domain);
        const passBDomains = TARGET_PLATFORMS.slice(10, 20).map((p) => p.domain);

        const [passAResult, passBResult] = await Promise.allSettled([
          runSingleGroundedPass(ai, rawQuery, rawCategory, passADomains, 'بخش اول: نیازمندی‌ها و پلتفرم‌های عمومی و خودرویی'),
          runSingleGroundedPass(ai, rawQuery, rawCategory, passBDomains, 'بخش دوم: مراجع صنعتی، B2B و فروشگاه‌ها'),
        ]);

        if (passAResult.status === 'rejected' && passBResult.status === 'rejected') {
          const formatted = formatGeminiError(passAResult.reason);
          res.status(formatted.status).json({ error: formatted.message });
          return;
        }

        const rawItems: Array<Record<string, unknown>> = [];
        const allGroundingRefs: GroundingReference[] = [];
        const summaries: string[] = [];

        if (passAResult.status === 'fulfilled') {
          rawItems.push(...passAResult.value.items);
          allGroundingRefs.push(...passAResult.value.groundingRefs);
          if (passAResult.value.summary) summaries.push(passAResult.value.summary);
        }
        if (passBResult.status === 'fulfilled') {
          rawItems.push(...passBResult.value.items);
          allGroundingRefs.push(...passBResult.value.groundingRefs);
          if (passBResult.value.summary) summaries.push(passBResult.value.summary);
        }

        // Deduplicate grounding references
        const refSeen = new Set<string>();
        const uniqueRefs: GroundingReference[] = [];
        for (const r of allGroundingRefs) {
          if (!refSeen.has(r.uri)) {
            refSeen.add(r.uri);
            uniqueRefs.push(r);
          }
        }

        // Normalize and deduplicate extracted listings
        const itemDedup = new Set<string>();
        const normalizedResults: SearchResultItem[] = [];

        for (let i = 0; i < rawItems.length; i++) {
          const raw = rawItems[i];
          const title = typeof raw.title === 'string' ? raw.title.trim().slice(0, 180) : '';
          if (!title) continue;

          const phones = normalizePhoneNumbers(raw.phoneNumbers);
          if (phones.length === 0) continue;

          const rawSourceUrl = sanitizeHttpUrl(raw.sourceUrl);
          const matchingRef = uniqueRefs.find((ref) => {
            const d = typeof raw.sourceDomain === 'string' ? raw.sourceDomain.toLowerCase() : '';
            return d && ref.uri.toLowerCase().includes(d);
          });
          const sourceUrl = rawSourceUrl || matchingRef?.uri || '';
          if (!sourceUrl) continue;

          const dedupKey = `${phones[0]}|${extractDomain(sourceUrl)}|${title.slice(0, 32)}`;
          if (itemDedup.has(dedupKey)) continue;
          itemDedup.add(dedupKey);

          const priceTextRaw =
            typeof raw.priceText === 'string' && raw.priceText.trim()
              ? raw.priceText.trim().slice(0, 80)
              : 'توافقی / تماس بگیرید';
          const priceNumeric = parsePriceNumeric(raw.priceNumeric, priceTextRaw);
          const priceText = priceNumeric ? priceTextRaw : 'توافقی / تماس بگیرید';

          const rawAvail = typeof raw.availability === 'string' ? raw.availability.trim() : '';
          const availability: AvailabilityStatus =
            rawAvail === 'سفارشی'
              ? 'سفارشی'
              : rawAvail === 'استعلام موجودی'
                ? 'استعلام موجودی'
                : 'موجود';

          const sourceDomain = extractDomain(
            sourceUrl,
            typeof raw.sourceDomain === 'string' ? raw.sourceDomain : undefined
          );

          normalizedResults.push({
            id: `res_${normalizedResults.length + 1}`,
            title,
            phoneNumbers: phones.slice(0, 4),
            priceText,
            priceNumeric,
            sellerName:
              typeof raw.sellerName === 'string' && raw.sellerName.trim()
                ? raw.sellerName.trim().slice(0, 100)
                : 'فروشنده معتبر',
            city:
              typeof raw.city === 'string' && raw.city.trim()
                ? raw.city.trim().slice(0, 60)
                : 'ایران',
            availability,
            specsSummary:
              typeof raw.specsSummary === 'string' && raw.specsSummary.trim()
                ? raw.specsSummary.trim().slice(0, 350)
                : 'جزئیات کامل محصول در صفحه مرجع آگهی قابل مشاهده است.',
            sourceDomain,
            sourceName: mapPlatformPersianName(sourceDomain),
            sourceUrl,
            imageUrl: sanitizeHttpUrl(raw.imageUrl),
            publishedAtText:
              typeof raw.publishedAtText === 'string' && raw.publishedAtText.trim()
                ? raw.publishedAtText.trim().slice(0, 40)
                : 'ثبت‌شده در وب',
            orderIndex: normalizedResults.length,
          });

          if (normalizedResults.length >= 35) break;
        }

        const totalPhones = normalizedResults.reduce(
          (acc, item) => acc + item.phoneNumbers.length,
          0
        );

        const combinedSummary =
          summaries.join(' ').trim().slice(0, 1800) ||
          (normalizedResults.length > 0
            ? `تعداد ${normalizedResults.length} آگهی معتبر دارای شماره تماس صریح برای «${rawQuery}» از منابع صنعتی و نیازمندی‌های ایران استخراج شد.`
            : `جست‌وجو در ۲۰ مرجع تخصصی و کل وب برای «${rawQuery}» انجام شد.`);

        res.json({
          query: rawQuery,
          category: rawCategory || '',
          summary: combinedSummary,
          results: normalizedResults,
          groundingReferences: uniqueRefs.slice(0, 25),
          platformsScanned: TARGET_PLATFORMS.length,
          phonesCount: totalPhones,
          executedAtIso: new Date().toISOString(),
        });
      } catch (err) {
        const formatted = formatGeminiError(err);
        res.status(formatted.status).json({ error: formatted.message });
      }
    }
  );

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Avesta Phone Finder server listening on http://0.0.0.0:${port}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
