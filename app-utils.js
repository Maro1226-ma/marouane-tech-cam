export const d2r = (degrees) => (degrees * Math.PI) / 180;
export const r2d = (radians) => (radians * 180) / Math.PI;
export const n360 = (angle) => ((angle % 360) + 360) % 360;

export function computePrayers(date, lat, lng, method, tzOff) {
  let y = date.getFullYear();
  let m = date.getMonth() + 1;
  const day = date.getDate();
  if (m <= 2) {
    y -= 1;
    m += 12;
  }

  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);
  const JD = Math.floor(365.25 * (y + 4716)) +
    Math.floor(30.6001 * (m + 1)) + day + B - 1524.5;
  const D = JD - 2451545.0;
  const g = n360(357.529 + 0.98560028 * D);
  const q = n360(280.459 + 0.98564736 * D);
  const L = n360(q + 1.915 * Math.sin(d2r(g)) +
    0.02 * Math.sin(d2r(2 * g)));
  const e = 23.439 - 0.00000036 * D;
  const RA = r2d(
    Math.atan2(
      Math.cos(d2r(e)) * Math.sin(d2r(L)),
      Math.cos(d2r(L)),
    ),
  ) / 15;
  const decl = r2d(Math.asin(
    Math.sin(d2r(e)) * Math.sin(d2r(L)),
  ));
  const eqt = q / 15 - n360(RA * 15) / 15;
  const dhuhr = 12 + tzOff - lng / 15 - eqt;
  const ha = (ang) => {
    const v =
      (Math.sin(d2r(ang)) - Math.sin(d2r(lat)) * Math.sin(d2r(decl))) /
      (Math.cos(d2r(lat)) * Math.cos(d2r(decl)));
    if (v > 1 || v < -1) return null;
    return r2d(Math.acos(v)) / 15;
  };
  const asrHa =
    ha(r2d(Math.atan(1 / (1 + Math.tan(d2r(Math.abs(lat - decl))))))) ??
    3.5;
  const p =
    {
      umm: { f: -18.5, iOff: 1.5 },
      mwl: { f: -18, i: -17 },
      egypt: { f: -19.5, i: -17.5 },
    }[method] || { f: -18.5, iOff: 1.5 };
  const sr = ha(-0.833) ?? 6;
  const fajr = dhuhr - (ha(p.f) ?? 7.2);
  const sunrise = dhuhr - sr;
  const asr = dhuhr + asrHa;
  const maghrib = dhuhr + sr;
  const isha = p.iOff
    ? maghrib + p.iOff
    : dhuhr + (ha(p.i) ?? 7.2);
  const toM = (h) => Math.round((((h % 24) + 24) % 24) * 60);

  return [
    { id: "fajr", name: "الفجر", m: toM(fajr) },
    { id: "sunrise", name: "الشروق", m: toM(sunrise) },
    { id: "dhuhr", name: "الظهر", m: toM(dhuhr) },
    { id: "asr", name: "العصر", m: toM(asr) },
    { id: "maghrib", name: "المغرب", m: toM(maghrib) },
    { id: "isha", name: "العشاء", m: toM(isha) },
  ];
}

export const fmtMin = (tm) => {
  const m = ((tm % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${
    String(m % 60).padStart(2, "0")
  }`;
};

export const fmtSec = (sec) => {
  const s = Math.max(0, Math.floor(sec));
  return `${String(Math.floor(s / 3600)).padStart(2, "0")}:${
    String(Math.floor((s % 3600) / 60)).padStart(2, "0")
  }:${String(s % 60).padStart(2, "0")}`;
};
