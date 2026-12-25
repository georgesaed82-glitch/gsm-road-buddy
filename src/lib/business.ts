/**
 * Single source of truth for GSM's public business facts.
 * Used by the site defaults, Google structured data and the /llms.txt summary.
 * Admin-saved settings may override contact details at runtime.
 */
export const BUSINESS = {
  name: "GSM Driving School",
  legalName: "George's School of Motoring",
  foundingYear: 2005,
  tagline: "George's School of Motoring · Established 2005",
  phone: "07961 585231",
  phoneIntl: "447961585231",
  email: "gsmdrivingschool@outlook.com",
  street: "71 Sandbourne House, Dartmouth Close",
  locality: "London",
  postcode: "W11 1DS",
  url: "https://www.gsmdrivingschool.com",
  geo: { latitude: 51.5121, longitude: -0.2098 },
  /** Confirmed public profiles only. */
  sameAs: [
    "https://www.instagram.com/gsm_driving_school_",
    "https://www.tiktok.com/@gsm.drivingschool",
    "https://www.facebook.com/share/1HySrwY5AA/?mibextid=wwXIfr",
    "https://maps.google.com/?cid=12315071950298926858",
  ],
} as const;

export const BUSINESS_ADDRESS = `${BUSINESS.street}, ${BUSINESS.locality} ${BUSINESS.postcode}`;

export function yearsTeaching(now = new Date()) {
  return now.getFullYear() - BUSINESS.foundingYear;
}

/** Regular business and lesson hours, UK time. Individual instructors' own schedules are separate. */
export const BUSINESS_TIMEZONE = "Europe/London";

export const LESSON_HOURS = [
  { days: ["Monday", "Tuesday", "Wednesday", "Thursday"], label: "Mon–Thu", opens: "09:30", closes: "18:00" },
  { days: ["Friday"], label: "Fri", opens: "08:30", closes: "18:00" },
  { days: ["Saturday"], label: "Sat", opens: "09:00", closes: "16:30" },
] as const;

export const LESSON_HOURS_TEXT = `${LESSON_HOURS.map((h) => `${h.label} ${h.opens}–${h.closes}`).join(", ")}, Sun closed`;

export const OPENING_HOURS_BY_DAY = {
  mon: "09:30 – 18:00",
  tue: "09:30 – 18:00",
  wed: "09:30 – 18:00",
  thu: "09:30 – 18:00",
  fri: "08:30 – 18:00",
  sat: "09:00 – 16:30",
  sun: "Closed",
} as const;

/** WhatsApp is open for messages at any time; replies are sent during the regular hours. */
export const WHATSAPP_REPLY_NOTE =
  "You can send a WhatsApp message at any time. We reply during our regular hours.";
export const WHATSAPP_REPLY_HOURS_TEXT = `${WHATSAPP_REPLY_NOTE} ${LESSON_HOURS_TEXT} (UK time).`;

/** wa.me link with an optional prefilled message. */
export function whatsappLink(message?: string) {
  const base = `https://wa.me/${BUSINESS.phoneIntl}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

/** George's confirmed automatic lesson prices (other instructors: confirmed on enquiry). */
export const GEORGE_PRICES = [
  { label: "Weekdays", price: "£70", unit: "per hour", note: "Pay as you go" },
  { label: "Weekday package", price: "£780", unit: "for 12 hours", note: "Paid in advance · equivalent to £65 per hour" },
  { label: "Weekends", price: "£80", unit: "per hour", note: "Pay as you go" },
  { label: "Weekend package", price: "£900", unit: "for 12 hours", note: "Paid in advance · equivalent to £75 per hour" },
] as const;

export const LESSON_TERMS = [
  "Lessons are paid for before they take place.",
  "Please give at least 48 hours' notice to cancel or reschedule a lesson.",
  "Lesson length is agreed when you book — longer sessions are possible.",
] as const;

export const GEORGE_AVAILABILITY =
  "George usually teaches Monday to Thursday, 09:30–18:00. Friday and weekend lessons are by prior arrangement. Other instructors' availability varies.";

export const TEAM_STARTING_RATE = 45;
export const TEAM_PRICE_SUMMARY =
  `Lessons with other GSM instructors start from £${TEAM_STARTING_RATE} per hour, depending on the instructor. Individual prices are available on enquiry. George’s prices are listed separately.`;
export const INSTRUCTOR_ENQUIRY_PRICES =
  "Prices available on enquiry. Please contact us for this instructor’s current rates and availability.";

export function instructorPricing(name: string) {
  return /^george\b/i.test(name.trim())
    ? { kind: "george" as const, prices: GEORGE_PRICES }
    : { kind: "enquiry" as const, message: INSTRUCTOR_ENQUIRY_PRICES };
}

export const PRICE_SUMMARY =
  `George's automatic lessons: £70/hour weekdays (£780 for 12 hours prepaid), £80/hour weekends (£900 for 12 hours prepaid). ${TEAM_PRICE_SUMMARY}`;
