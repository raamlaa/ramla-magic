/** The arithmetic behind the Lab's calculators. No DOM here, so it is easy to check. */

export const WORDS_HEARD = 7; // about 150 words a minute, for three seconds
export const words = (text: string) => text.trim().split(/\s+/).filter(Boolean);

/** A division that would be infinite or NaN has no answer. */
const per = (a: number, b: number) => (b > 0 && Number.isFinite(a / b) ? a / b : null);

export const revenue = (views: number, rpm: number) => (views / 1000) * rpm;

export function deal(d: { fee: number; costs: number; commission: number; hours: number }) {
  const cut = (d.fee * d.commission) / 100;
  const net = d.fee - d.costs - cut;
  return { cut, net, hourly: per(net, d.hours) };
}

export function automation(a: {
  minutes: number;
  runs: number;
  weeks: number;
  hourly: number;
  saved: number;
  setup: number;
  upkeep: number;
}) {
  const hours = (a.minutes * a.runs * a.weeks) / 60;
  const back = (hours * a.saved) / 100;
  const gross = back * a.hourly;
  const monthlyNet = gross / 12 - a.upkeep;
  return {
    hours,
    back,
    value: gross - a.setup - 12 * a.upkeep,
    breakEven: per(a.setup, monthlyNet),
  };
}

export function meetings(m: {
  people: number;
  minutes: number;
  hourly: number;
  perWeek: number;
  weeks: number;
  reading: number;
  /** Percentage of meetings that stay meetings. */
  keep: number;
}) {
  const cost = (min: number) => ((m.people * min) / 60) * m.hourly;
  const each = cost(m.minutes);
  const yearly = each * m.perWeek * m.weeks;
  const messages = cost(m.reading) * m.perWeek * m.weeks;
  return { each, yearly, messages, saved: ((yearly - messages) * (100 - m.keep)) / 100 };
}

export function money(x: number, currency = "USD") {
  // Rounded to cents first, so 13559.999999999998 reads as 13,560. The + 0 turns -0 into 0.
  const cents = Math.round(x * 100) / 100 + 0;
  const n = Number.isFinite(cents) ? cents : x;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(n);
}
export const plain = (x: number, digits = 1) => x.toLocaleString("en-US", { maximumFractionDigits: digits });
