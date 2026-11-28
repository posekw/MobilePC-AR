import { LOCALE, buzz, cfg, chime, fmtHM, h, t, tp } from '../main.js';
import { W } from '../registry.js';

// ---------------------------------------------------------------- prayer times
// Worked out on the phone, with no internet: the sun's position for the day and the angles each country's calendar uses.
// The country comes from the phone's own time zone, so the times follow the country by themselves; the city's coordinates
// come from the same table, or from the weather settings when a city was set there.

// Calculation methods: fajr and isha are the sun's angle below the horizon, or isha as minutes after maghrib.
// adj: minutes the official calendar adds to each time (fajr, sunrise, dhuhr, asr, maghrib, isha).
export const METHODS = {
  kuwait: { name: 'Kuwait', fajr: 18, isha: 17.5 },
  makkah: { name: 'Umm al-Qura', fajr: 18.5, ishaMin: 90, ramadanIshaMin: 120 },
  qatar: { name: 'Qatar', fajr: 18, ishaMin: 90 },
  gulf: { name: 'Gulf', fajr: 19.5, ishaMin: 90 },
  dubai: { name: 'UAE', fajr: 18.2, isha: 18.2 },
  egypt: { name: 'Egypt', fajr: 19.5, isha: 17.5 },
  mwl: { name: 'Muslim World League', fajr: 18, isha: 17 },
  jordan: { name: 'Jordan', fajr: 18, isha: 18 },
  algeria: { name: 'Algeria', fajr: 18, isha: 17 },
  tunisia: { name: 'Tunisia', fajr: 18, isha: 18 },
  morocco: { name: 'Morocco', fajr: 19, isha: 17 },
  turkey: { name: 'Turkey', fajr: 18, isha: 17 },
  karachi: { name: 'Karachi', fajr: 18, isha: 18, hanafi: true },
  tehran: { name: 'Tehran', fajr: 17.7, isha: 14, maghribAngle: 4.5 },
  singapore: { name: 'Singapore', fajr: 20, isha: 18 },
  isna: { name: 'North America (ISNA)', fajr: 15, isha: 15 },
};

// Time zone → country, its main city (Arabic name, coordinates) and the method its official calendar follows.
export const ZONES = {
  'Asia/Kuwait': ['الكويت', 'مدينة الكويت', 29.3759, 47.9774, 'kuwait'],
  'Asia/Riyadh': ['السعودية', 'الرياض', 24.7136, 46.6753, 'makkah'],
  'Asia/Qatar': ['قطر', 'الدوحة', 25.2854, 51.531, 'qatar'],
  'Asia/Bahrain': ['البحرين', 'المنامة', 26.2285, 50.586, 'gulf'],
  'Asia/Dubai': ['الإمارات', 'دبي', 25.2048, 55.2708, 'dubai'],
  'Asia/Muscat': ['عُمان', 'مسقط', 23.588, 58.3829, 'gulf'],
  'Asia/Aden': ['اليمن', 'صنعاء', 15.3694, 44.191, 'makkah'],
  'Asia/Baghdad': ['العراق', 'بغداد', 33.3152, 44.3661, 'mwl'],
  'Asia/Amman': ['الأردن', 'عمّان', 31.9539, 35.9106, 'jordan'],
  'Asia/Damascus': ['سوريا', 'دمشق', 33.5138, 36.2765, 'mwl'],
  'Asia/Beirut': ['لبنان', 'بيروت', 33.8938, 35.5018, 'mwl'],
  'Asia/Gaza': ['فلسطين', 'غزة', 31.5017, 34.4668, 'egypt'],
  'Asia/Hebron': ['فلسطين', 'القدس', 31.7683, 35.2137, 'egypt'],
  'Asia/Jerusalem': ['فلسطين', 'القدس', 31.7683, 35.2137, 'egypt'],
  'Africa/Cairo': ['مصر', 'القاهرة', 30.0444, 31.2357, 'egypt'],
  'Africa/Khartoum': ['السودان', 'الخرطوم', 15.5007, 32.5599, 'egypt'],
  'Africa/Tripoli': ['ليبيا', 'طرابلس', 32.8872, 13.1913, 'egypt'],
  'Africa/Tunis': ['تونس', 'تونس', 36.8065, 10.1815, 'tunisia'],
  'Africa/Algiers': ['الجزائر', 'الجزائر', 36.7538, 3.0588, 'algeria'],
  'Africa/Casablanca': ['المغرب', 'الرباط', 34.0209, -6.8416, 'morocco'],
  'Africa/Nouakchott': ['موريتانيا', 'نواكشوط', 18.0735, -15.9582, 'mwl'],
  'Africa/Mogadishu': ['الصومال', 'مقديشو', 2.0469, 45.3182, 'mwl'],
  'Africa/Djibouti': ['جيبوتي', 'جيبوتي', 11.5721, 43.1456, 'mwl'],
  'Europe/Istanbul': ['تركيا', 'إسطنبول', 41.0082, 28.9784, 'turkey'],
  'Asia/Tehran': ['إيران', 'طهران', 35.6892, 51.389, 'tehran'],
  'Asia/Karachi': ['باكستان', 'كراتشي', 24.8607, 67.0011, 'karachi'],
  'Asia/Dhaka': ['بنغلاديش', 'دكا', 23.8103, 90.4125, 'karachi'],
  'Asia/Kolkata': ['الهند', 'دلهي', 28.6139, 77.209, 'karachi'],
  'Asia/Jakarta': ['إندونيسيا', 'جاكرتا', -6.2088, 106.8456, 'singapore'],
  'Asia/Kuala_Lumpur': ['ماليزيا', 'كوالالمبور', 3.139, 101.6869, 'singapore'],
  'Asia/Singapore': ['سنغافورة', 'سنغافورة', 1.3521, 103.8198, 'singapore'],
  'Europe/London': ['بريطانيا', 'لندن', 51.5074, -0.1278, 'mwl'],
  'Europe/Paris': ['فرنسا', 'باريس', 48.8566, 2.3522, 'mwl'],
  'Europe/Berlin': ['ألمانيا', 'برلين', 52.52, 13.405, 'mwl'],
  'America/New_York': ['أمريكا', 'نيويورك', 40.7128, -74.006, 'isna'],
  'America/Chicago': ['أمريكا', 'شيكاغو', 41.8781, -87.6298, 'isna'],
  'America/Los_Angeles': ['أمريكا', 'لوس أنجلوس', 34.0522, -118.2437, 'isna'],
  'America/Toronto': ['كندا', 'تورنتو', 43.6532, -79.3832, 'isna'],
};

const rad = (d) => (d * Math.PI) / 180, deg = (r) => (r * 180) / Math.PI;
const fix = (a, b) => ((a % b) + b) % b;

// The sun's declination and the equation of time for a Julian date (the standard low-precision formulas, good to a minute).
function sun(jd) {
  const D = jd - 2451545.0;
  const g = fix(357.529 + 0.98560028 * D, 360), q = fix(280.459 + 0.98564736 * D, 360);
  const L = fix(q + 1.915 * Math.sin(rad(g)) + 0.02 * Math.sin(rad(2 * g)), 360);
  const e = 23.439 - 0.00000036 * D;
  const RA = fix(deg(Math.atan2(Math.cos(rad(e)) * Math.sin(rad(L)), Math.cos(rad(L)))) / 15, 24);
  return { decl: deg(Math.asin(Math.sin(rad(e)) * Math.sin(rad(L)))), eqt: q / 15 - RA };
}

/** Prayer times for one local day as Date objects: { fajr, sunrise, dhuhr, asr, maghrib, isha }.
 *  date: any moment of that day; lat/lon in degrees; m: a METHODS entry; hanafi: the later asr. */
export function prayerTimes(date, lat, lon, m, hanafi = !!m.hanafi) {
  const y = date.getFullYear(), mo = date.getMonth(), d = date.getDate();
  const midnight = new Date(y, mo, d);
  const tz = -midnight.getTimezoneOffset() / 60 - 0; // hours east of UTC on that day
  const jd0 = Date.UTC(y, mo, d) / 864e5 + 2440587.5 - lon / 360;
  const at = (hours) => sun(jd0 + hours / 24);
  const noon = (hours) => 12 - at(hours).eqt;
  // hours from noon until the sun is `angle` degrees below the horizon
  const arc = (angle, hours) => {
    const { decl } = at(hours);
    const c = (-Math.sin(rad(angle)) - Math.sin(rad(decl)) * Math.sin(rad(lat))) / (Math.cos(rad(decl)) * Math.cos(rad(lat)));
    return c < -1 || c > 1 ? NaN : deg(Math.acos(c)) / 15;
  };
  const asrArc = (hours) => {
    const { decl } = at(hours);
    const angle = -deg(Math.atan(1 / ((hanafi ? 2 : 1) + Math.tan(rad(Math.abs(lat - decl))))));
    return arc(angle, hours);
  };
  // two passes: the first guesses each time, the second takes the sun at that guess
  let r = { fajr: 5, sunrise: 6, dhuhr: 12, asr: 13, sunset: 18, maghrib: 18, isha: 18 };
  for (let pass = 0; pass < 2; pass++) {
    const n = (k) => noon(r[k]);
    r = {
      fajr: n('fajr') - arc(m.fajr, r.fajr),
      sunrise: n('sunrise') - arc(0.833, r.sunrise),
      dhuhr: n('dhuhr'),
      asr: n('asr') + asrArc(r.asr),
      sunset: n('sunset') + arc(0.833, r.sunset),
      maghrib: n('maghrib') + arc(m.maghribAngle ?? 0.833, r.maghrib),
      isha: m.isha ? n('isha') + arc(m.isha, r.isha) : NaN,
    };
  }
  if (!m.isha) r.isha = r.maghrib + (isRamadan(date) && m.ramadanIshaMin ? m.ramadanIshaMin : m.ishaMin) / 60;
  const adj = m.adj || {};
  const out = {};
  for (const k of ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha']) {
    const local = r[k] - lon / 15 + tz + (adj[k] || 0) / 60;
    // rounded to the minute like the printed calendars (seconds 30 and up go to the next minute)
    out[k] = Number.isFinite(local) ? new Date(Math.round((midnight.getTime() + local * 3600e3) / 60e3) * 60e3) : null;
  }
  return out;
}

const HIJRI_AR = ['محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'];
const HIJRI_EN = ['Muharram', 'Safar', 'Rabi I', 'Rabi II', 'Jumada I', 'Jumada II', 'Rajab', "Sha'ban", 'Ramadan', 'Shawwal', "Dhu al-Qi'dah", 'Dhu al-Hijjah'];

/** Hijri day, month (1-12) and year. Umm al-Qura from Intl when the WebView really has that calendar; older WebViews
 *  silently fall back to Gregorian names with odd numbers ("June 16, 1448 BC"), so then the tabular calendar is used. */
export function hijriDate(date) {
  try {
    const f = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'numeric', year: 'numeric' });
    if (/^islamic/.test(f.resolvedOptions().calendar)) {
      const p = Object.fromEntries(f.formatToParts(date).map((x) => [x.type, x.value]));
      const d = parseInt(p.day, 10), m = parseInt(p.month, 10), y = parseInt(p.year || p.relatedYear, 10);
      if (d >= 1 && d <= 30 && m >= 1 && m <= 12 && y > 1300 && y < 1700) return { d, m, y };
    }
  } catch (_) {}
  // tabular Islamic calendar (civil epoch), at most a day off Umm al-Qura
  const jd = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 864e5) + 2440588;
  const y = Math.floor((30 * (jd - 1948440) + 10646) / 10631);
  const start = (yy) => 1948440 + 354 * (yy - 1) + Math.floor((3 + 11 * yy) / 30);
  const m = Math.min(12, Math.ceil((jd - 29 - start(y)) / 29.5) + 1);
  const d = jd - (start(y) + Math.ceil(29.5 * (m - 1))) + 1;
  return { d, m, y };
}

function hijriText(date) {
  const { d, m, y } = hijriDate(date);
  return LOCALE.startsWith('ar') ? `${d} ${HIJRI_AR[m - 1]} ${y} هـ` : `${d} ${HIJRI_EN[m - 1]} ${y} AH`;
}

function isRamadan(date) {
  return hijriDate(date).m === 9;
}

/** The place and method the widget uses: the phone's time zone picks the country; the weather city's coordinates win
 *  when one was set there (the default weather city is Tallinn, which means "not set"). */
export function prayerPlace(o = {}) {
  let zone = '';
  try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (_) {}
  const z = ZONES[zone];
  const wx = cfg.weather;
  const wxSet = wx && Number.isFinite(+wx.lat) && Number.isFinite(+wx.lon) && wx.city && wx.city !== 'Tallinn';
  const method = METHODS[o.method] ? o.method : z ? z[4] : 'mwl';
  if (wxSet && (!z || o.place === 'weather')) return { country: z?.[0] || '', city: wx.city, lat: +wx.lat, lon: +wx.lon, method };
  if (z) return { country: z[0], city: z[1], lat: z[2], lon: z[3], method };
  if (wxSet) return { country: '', city: wx.city, lat: +wx.lat, lon: +wx.lon, method };
  return { country: '', city: 'مكة المكرمة', lat: 21.4225, lon: 39.8262, method: 'makkah' };
}

export const PRAYERS = [['fajr', 'Fajr'], ['sunrise', 'Sunrise'], ['dhuhr', 'Dhuhr'], ['asr', 'Asr'], ['maghrib', 'Maghrib'], ['isha', 'Isha']];

W.prayer = {
  needs: ['tick'],
  always: true, // the call goes off on whatever page is showing
  create(box, { o }) {
    const sub = h('span', 'w-sub');
    const name = h('div', 'pr-name'), when = h('div', 'pr-when'), left = h('div', 'pr-left');
    const hijri = h('div', 'pr-hijri');
    const rows = PRAYERS.map(([k, label]) => h('div', 'pr-row pr-' + k, h('span', 'pr-n', tp(label)), h('span', 'pr-t', '—')));
    box.classList.add('prayer');
    box.append(h('div', 'w-title', tp('Prayer times'), sub), h('div', 'pr-next', name, when, left), hijri, h('div', 'pr-list', rows));
    let day = '', times = null, tomorrowFajr = null, called = '', shownSec = -1;
    const alert = o.alert !== false, sound = o.sound !== false;
    const calc = (now) => {
      const p = prayerPlace(o);
      const m = METHODS[p.method];
      times = prayerTimes(now, p.lat, p.lon, m);
      tomorrowFajr = prayerTimes(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1), p.lat, p.lon, m).fajr;
      sub.textContent = p.city;
      rows.forEach((row, i) => { row.lastChild.textContent = times[PRAYERS[i][0]] ? fmtHM(times[PRAYERS[i][0]]) : '—'; });
      hijri.textContent = hijriText(now);
    };
    return {
      update() {
        const now = new Date();
        const key = now.toDateString();
        if (key !== day) { day = key; calc(now); }
        // the next of the five prayers (sunrise is shown but is not a prayer)
        const order = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
        let next = order.find((k) => times[k] && times[k] > now), at = next ? times[next] : tomorrowFajr;
        if (!next) next = 'fajr';
        const current = [...order].reverse().find((k) => times[k] && times[k] <= now) || null;
        // the call: once, in the first minute of each prayer's time
        if (current && alert) {
          const id = key + current;
          if (called !== id && now - times[current] < 60_000) {
            called = id;
            buzz('0,400,200,400');
            if (sound) chime(o.soundVolume ?? 70, true);
          } else if (!called) called = id; // opened after the time: no call for a prayer already under way
        }
        const sec = Math.floor(now / 1000);
        if (sec === shownSec) return;
        shownSec = sec;
        name.textContent = tp(PRAYERS.find(([k]) => k === next)[1]);
        when.textContent = at ? fmtHM(at) : '—';
        // h:mm left, or m:ss in the last hour: numbers only, so it reads the same in every language and direction
        const ms = at ? Math.max(0, at - now) : 0, two = (n) => String(n).padStart(2, '0');
        const dur = ms >= 3600e3 ? `${Math.floor(ms / 3600e3)}:${two(Math.floor((ms % 3600e3) / 60e3))}` : `${Math.floor(ms / 60e3)}:${two(Math.floor((ms % 60e3) / 1000))}`;
        left.textContent = at ? t('w.prayerIn', { dur }) : '';
        rows.forEach((row, i) => {
          row.classList.toggle('now', PRAYERS[i][0] === current);
          row.classList.toggle('next', PRAYERS[i][0] === next);
        });
      },
    };
  },
};
