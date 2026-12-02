import { reportApiFailure } from "@/lib/monitoring/errorTracker";
import { setBoundedMapEntry } from "@/lib/security/requestValidation";
import type { GeocodeResult } from "@/lib/types";

const LOCAL_CITIES: Record<
  string,
  { displayName: string; lat: number; lon: number }
> = {
  черновцы: { displayName: "Chernivtsi (Черновцы), Ukraine", lat: 48.2865, lon: 25.9377 },
  чернівці: { displayName: "Chernivtsi (Чернівці), Ukraine", lat: 48.2865, lon: 25.9377 },
  chernivtsi: { displayName: "Chernivtsi, Ukraine", lat: 48.2865, lon: 25.9377 },
  czernowitz: { displayName: "Czernowitz / Chernivtsi, Ukraine", lat: 48.2865, lon: 25.9377 },
  одесса: { displayName: "Odesa (Одесса), Ukraine", lat: 46.4825, lon: 30.7233 },
  одеса: { displayName: "Odesa (Одеса), Ukraine", lat: 46.4825, lon: 30.7233 },
  odesa: { displayName: "Odesa, Ukraine", lat: 46.4825, lon: 30.7233 },
  odessa: { displayName: "Odesa, Ukraine", lat: 46.4825, lon: 30.7233 },
  измаил: { displayName: "Izmail (Измаил), Ukraine", lat: 45.3502, lon: 28.8364 },
  ізмаїл: { displayName: "Izmail (Ізмаїл), Ukraine", lat: 45.3502, lon: 28.8364 },
  izmail: { displayName: "Izmail, Ukraine", lat: 45.3502, lon: 28.8364 },
  кишинев: { displayName: "Chișinău (Кишинёв), Moldova", lat: 47.0105, lon: 28.8638 },
  кишинёв: { displayName: "Chișinău (Кишинёв), Moldova", lat: 47.0105, lon: 28.8638 },
  кишинів: { displayName: "Chișinău (Кишинів), Moldova", lat: 47.0105, lon: 28.8638 },
  chisinau: { displayName: "Chișinău, Moldova", lat: 47.0105, lon: 28.8638 },
  бельцы: { displayName: "Bălți (Бельцы), Moldova", lat: 47.7617, lon: 27.9289 },
  balti: { displayName: "Bălți, Moldova", lat: 47.7617, lon: 27.9289 },
  львов: { displayName: "Lviv (Львов), Ukraine", lat: 49.8397, lon: 24.0297 },
  львів: { displayName: "Lviv (Львів), Ukraine", lat: 49.8397, lon: 24.0297 },
  lviv: { displayName: "Lviv, Ukraine", lat: 49.8397, lon: 24.0297 },
  lwow: { displayName: "Lwów / Lviv, Ukraine", lat: 49.8397, lon: 24.0297 },
  тернополь: { displayName: "Ternopil (Тернополь), Ukraine", lat: 49.5535, lon: 25.5948 },
  тернопіль: { displayName: "Ternopil (Тернопіль), Ukraine", lat: 49.5535, lon: 25.5948 },
  ternopil: { displayName: "Ternopil, Ukraine", lat: 49.5535, lon: 25.5948 },
  брест: { displayName: "Brest (Брест), Belarus", lat: 52.0976, lon: 23.7341 },
  brest: { displayName: "Brest, Belarus", lat: 52.0976, lon: 23.7341 },
  гродно: { displayName: "Grodno (Гродно), Belarus", lat: 53.6694, lon: 23.8131 },
  grodno: { displayName: "Grodno, Belarus", lat: 53.6694, lon: 23.8131 },
  ужгород: { displayName: "Uzhhorod (Ужгород), Ukraine", lat: 48.6208, lon: 22.2879 },
  uzhhorod: { displayName: "Uzhhorod, Ukraine", lat: 48.6208, lon: 22.2879 },
  мукачево: { displayName: "Mukachevo (Мукачево), Ukraine", lat: 48.4414, lon: 22.7136 },
  mukachevo: { displayName: "Mukachevo, Ukraine", lat: 48.4414, lon: 22.7136 },
  калининград: { displayName: "Kaliningrad / Königsberg", lat: 54.7104, lon: 20.4522 },
  кенигсберг: { displayName: "Königsberg / Kaliningrad", lat: 54.7104, lon: 20.4522 },
  kaliningrad: { displayName: "Kaliningrad / Königsberg", lat: 54.7104, lon: 20.4522 },
  konigsberg: { displayName: "Königsberg / Kaliningrad", lat: 54.7104, lon: 20.4522 },
  саратов: { displayName: "Saratov (Саратов), Russia", lat: 51.5336, lon: 46.0343 },
  saratov: { displayName: "Saratov, Russia", lat: 51.5336, lon: 46.0343 },
  энгельс: { displayName: "Engels / Pokrovsk (Volga German ASSR)", lat: 51.4828, lon: 46.125 },
  engels: { displayName: "Engels (Volga German ASSR)", lat: 51.4828, lon: 46.125 },
  киев: { displayName: "Kyiv (Киев), Ukraine", lat: 50.4501, lon: 30.5234 },
  київ: { displayName: "Kyiv (Київ), Ukraine", lat: 50.4501, lon: 30.5234 },
  kyiv: { displayName: "Kyiv, Ukraine", lat: 50.4501, lon: 30.5234 },
  kiev: { displayName: "Kyiv, Ukraine", lat: 50.4501, lon: 30.5234 },
  минск: { displayName: "Minsk (Минск), Belarus", lat: 53.9006, lon: 27.559 },
  minsk: { displayName: "Minsk, Belarus", lat: 53.9006, lon: 27.559 },
  вильнюс: { displayName: "Vilnius (Вильнюс), Lithuania", lat: 54.6872, lon: 25.2797 },
  vilnius: { displayName: "Vilnius, Lithuania", lat: 54.6872, lon: 25.2797 },
  каунас: { displayName: "Kaunas (Каунас), Lithuania", lat: 54.8985, lon: 23.9036 },
  kaunas: { displayName: "Kaunas, Lithuania", lat: 54.8985, lon: 23.9036 },
  рига: { displayName: "Riga (Рига), Latvia", lat: 56.9496, lon: 24.1052 },
  riga: { displayName: "Riga, Latvia", lat: 56.9496, lon: 24.1052 },
  мариуполь: { displayName: "Mariupol (Мариуполь), Ukraine", lat: 47.0971, lon: 37.5434 },
  маріуполь: { displayName: "Mariupol (Маріуполь), Ukraine", lat: 47.0971, lon: 37.5434 },
  mariupol: { displayName: "Mariupol, Ukraine", lat: 47.0971, lon: 37.5434 },
  бердичев: { displayName: "Berdychiv (Бердичев), Ukraine", lat: 49.892, lon: 28.602 },
  бердичів: { displayName: "Berdychiv (Бердичів), Ukraine", lat: 49.892, lon: 28.602 },
  berdychiv: { displayName: "Berdychiv, Ukraine", lat: 49.892, lon: 28.602 },
  владивосток: { displayName: "Vladivostok (Владивосток), Russia", lat: 43.1155, lon: 131.8855 },
  vladivostok: { displayName: "Vladivostok, Russia", lat: 43.1155, lon: 131.8855 },
  москва: { displayName: "Moscow (Москва), Russia", lat: 55.7558, lon: 37.6173 },
  moscow: { displayName: "Moscow, Russia", lat: 55.7558, lon: 37.6173 },
  берлин: { displayName: "Berlin, Germany", lat: 52.52, lon: 13.405 },
  berlin: { displayName: "Berlin, Germany", lat: 52.52, lon: 13.405 },
  варшава: { displayName: "Warsaw (Варшава), Poland", lat: 52.2297, lon: 21.0122 },
  warsaw: { displayName: "Warsaw, Poland", lat: 52.2297, lon: 21.0122 },
  болгария: { displayName: "Sofia, Bulgaria", lat: 42.6977, lon: 23.3219 },
  болград: { displayName: "Bolhrad (Болград), Ukraine", lat: 45.6789, lon: 28.6131 },
  bolhrad: { displayName: "Bolhrad, Ukraine", lat: 45.6789, lon: 28.6131 },
};

const geoCache = new Map<string, { value: GeocodeResult | null; expiresAt: number }>();

export async function geocodeBirthplace(
  rawQuery?: string
): Promise<GeocodeResult | null> {
  const query = rawQuery?.trim();
  if (!query) return null;

  const key = query.toLowerCase();
  const localMatch = LOCAL_CITIES[key];
  if (localMatch) {
    return {
      query,
      displayName: localMatch.displayName,
      lat: localMatch.lat,
      lon: localMatch.lon,
      source: "local",
    };
  }

  const cached = geoCache.get(key);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.value;
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
      query
    )}&format=json&limit=1`;

    const res = await fetch(url, {
      headers: {
        "User-Agent": "RootsRadarOSINT/1.0 (contact@rootsradar.cc)",
        Accept: "application/json",
      },
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!res.ok) {
      reportApiFailure({
        provider: "nominatim",
        operation: "geocode",
        statusCode: res.status,
        severity: res.status === 429 ? "error" : "warning",
        throttleMs: 120_000,
      });
      return null;
    }
    const data = (await res.json()) as Array<{
      lat: string;
      lon: string;
      display_name: string;
    }>;

    if (!Array.isArray(data) || data.length === 0) {
      setBoundedMapEntry(
        geoCache,
        key,
        { value: null, expiresAt: Date.now() + 1000 * 60 * 30 },
        400
      );
      return null;
    }

    const first = data[0];
    const parsed: GeocodeResult = {
      query,
      displayName: first.display_name,
      lat: Number.parseFloat(first.lat),
      lon: Number.parseFloat(first.lon),
      source: "nominatim",
    };

    setBoundedMapEntry(
      geoCache,
      key,
      { value: parsed, expiresAt: Date.now() + 1000 * 60 * 60 },
      400
    );
    return parsed;
  } catch (err) {
    reportApiFailure({
      provider: "nominatim",
      operation: "geocode",
      error: err,
      severity: "warning",
      throttleMs: 120_000,
    });
    return null;
  }
}
