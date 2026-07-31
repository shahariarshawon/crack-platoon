import type { Locale } from '@/i18n/config';

export const ENUM_TRANSLATIONS: Record<string, Record<string, Record<Locale, string>>> = {
  UserRole: {
    HOUSE_OWNER: { en: 'House Owner (Citizen)', bn: 'বাড়ির মালিক (নাগরিক)' },
    VAN_DRIVER: { en: 'Pedal-Van Driver', bn: 'পেডাল-ভ্যান চালক' },
    STS_MANAGER: { en: 'STS Station Manager', bn: 'এসটিএস ম্যানেজার' },
    LANDFILL_MANAGER: { en: 'Landfill Manager', bn: 'ল্যান্ডফিল ম্যানেজার' },
    AREA_HEAD: { en: 'Ward Inspector / Area Head', bn: 'ওয়ার্ড ইন্সপেক্টর / এলাকা প্রধান' },
    MAYOR: { en: 'Mayor / Executive Board', bn: 'মেয়র / প্রশাসক' },
    TRUCK_DRIVER: { en: 'Heavy Dump Truck Driver', bn: 'ভারী ডাম্প ট্রাক চালক' },
  },
  WasteType: {
    ORGANIC: { en: 'Organic Waste', bn: 'জৈব বর্জ্য' },
    RECYCLABLE: { en: 'Recyclable Waste', bn: 'পুনর্ব্যবহারযোগ্য বর্জ্য' },
    NON_RECYCLABLE: { en: 'Non-recyclable Waste', bn: 'অপুনর্ব্যবহারযোগ্য বর্জ্য' },
    MIXED: { en: 'Mixed Waste', bn: 'মিশ্র বর্জ্য' },
    UNKNOWN: { en: 'Unidentified Waste', bn: 'শনাক্ত না হওয়া বর্জ্য' },
  },
  PickupStatus: {
    PENDING: { en: 'Pickup Requested', bn: 'সংগ্রহের অনুরোধ পাঠানো হয়েছে' },
    ACCEPTED: { en: 'Driver Assigned', bn: 'চালকের নিকট অর্পিত' },
    IN_PROGRESS: { en: 'Van On The Way', bn: 'ভ্যান আসছে' },
    COLLECTED: { en: 'Pickup Completed', bn: 'বর্জ্য সংগ্রহ সম্পন্ন' },
    CANCELLED: { en: 'Request Cancelled', bn: 'অনুরোধ বাতিল করা হয়েছে' },
  },
  VanStatus: {
    IDLE: { en: 'Idle / Available', bn: 'প্রস্তুত / সচল' },
    COLLECTING: { en: 'Collecting Waste', bn: 'বর্জ্য সংগ্রহ করছে' },
    TRANSITING_TO_STS: { en: 'Heading to STS', bn: 'এসটিএস-এর দিকে যাচ্ছে' },
    UNLOADING: { en: 'Unloading at STS', bn: 'এসটিএস-এ বর্জ্য নামাচ্ছেন' },
    OFF_DUTY: { en: 'Off Duty', bn: 'ডিউটি সমাপ্ত' },
  },
  VanTripStatus: {
    ASSIGNED: { en: 'Trip Assigned', bn: 'ট্রিপ বরাদ্দ করা হয়েছে' },
    COLLECTING: { en: 'Collecting Route', bn: 'রুটে বর্জ্য সংগ্রহ' },
    FULL: { en: 'Capacity Reached', bn: 'ভ্যান পূর্ণ হয়েছে' },
    AT_STS: { en: 'Arrived at STS', bn: 'এসটিএস-এ পৌঁছেছেন' },
    COMPLETED: { en: 'Trip Completed', bn: 'ট্রিপ সম্পন্ন' },
    CANCELLED: { en: 'Trip Cancelled', bn: 'ট্রিপ বাতিল' },
  },
  TruckRequestStatus: {
    PENDING: { en: 'Truck Requested', bn: 'ট্রাকের জন্য অনুরোধ করা হয়েছে' },
    DISPATCHED: { en: 'Truck Dispatched', bn: 'ট্রাক রওয়ানা হয়েছে' },
    IN_TRANSIT: { en: 'Truck In Transit', bn: 'ট্রাক পথে আছে' },
    COMPLETED: { en: 'Request Fulfilled', bn: 'অনুরোধ সম্পন্ন' },
    CANCELLED: { en: 'Request Cancelled', bn: 'অনুরোধ বাতিল' },
  },
  TruckStatus: {
    IDLE: { en: 'Idle at Fleet', bn: 'প্রস্তুত' },
    TRANSITING: { en: 'In Transit', bn: 'পরিবহনরত' },
    UNLOADING: { en: 'Unloading at Landfill', bn: 'ল্যান্ডফিলে বর্জ্য খালাস হচ্ছে' },
    MAINTENANCE: { en: 'In Maintenance', bn: 'রক্ষণাবেক্ষণে' },
  },
  TruckTripStatus: {
    ASSIGNED: { en: 'Dispatch Assigned', bn: 'ট্রিপ নির্ধারিত' },
    MOVING_TO_STS: { en: 'En Route to STS', bn: 'এসটিএস-এর দিকে যাচ্ছে' },
    AT_STS: { en: 'Loading at STS', bn: 'এসটিএস-এ বর্জ্য লোড হচ্ছে' },
    LOADING: { en: 'Loading Bulk Waste', bn: 'বর্জ্য লোড করা হচ্ছে' },
    RETURNING_TO_LANDFILL: { en: 'Heading to Landfill', bn: 'ল্যান্ডফিলের দিকে যাচ্ছে' },
    AT_LANDFILL: { en: 'Arrived at Landfill', bn: 'ল্যান্ডফিলে পৌঁছেছেন' },
    UNLOADING: { en: 'Unloading Landfill', bn: 'ল্যান্ডফিলে নামাচ্ছেন' },
    COMPLETED: { en: 'Trip Completed', bn: 'ট্রিপ সফলভাবে সম্পন্ন' },
    CANCELLED: { en: 'Trip Cancelled', bn: 'ট্রিপ বাতিল' },
  },
  SeparationStatus: {
    EXCELLENT: { en: 'Perfect Separation', bn: 'চমৎকার পৃথকীকরণ' },
    PROPERLY_SEPARATED: { en: 'Properly Separated', bn: 'সঠিকভাবে পৃথক করা' },
    PARTIALLY_SEPARATED: { en: 'Partially Separated', bn: 'আংশিক পৃথক করা' },
    MIXED: { en: 'Mixed Waste', bn: 'মিশ্রিত বর্জ্য' },
    UNSEPARATED: { en: 'Not Separated', bn: 'পৃথক করা হয়নি' },
  },
  ComplaintStatus: {
    SUBMITTED: { en: 'Complaint Submitted', bn: 'অভিযোগ জমা দেওয়া হয়েছে' },
    UNDER_REVIEW: { en: 'Under Review', bn: 'পর্যালোচনায় আছে' },
    ASSIGNED: { en: 'Assigned to Officer', bn: 'কর্মকর্তার নিকট অর্পিত' },
    IN_PROGRESS: { en: 'Resolution In Progress', bn: 'সমাধান প্রক্রিয়া চলছে' },
    RESOLVED: { en: 'Resolved', bn: 'অভিযোগ সমাধান করা হয়েছে' },
    REOPENED: { en: 'Reopened', bn: 'পুনরায় তদন্তাধীন' },
  },
  ComplaintCategory: {
    MISSED_PICKUP: { en: 'Missed Waste Collection', bn: 'বর্জ্য সংগ্রহ বাদ পড়েছে' },
    SPILLAGE: { en: 'Spillage on Roadway', bn: 'রাস্তায় বর্জ্য ছড়িয়ে পড়া' },
    UNCOURTEOUS_BEHAVIOR: { en: 'Uncourteous Crew Behavior', bn: 'সংগ্রহকারী দলের অসদাচরণ' },
    ILLEGAL_DUMPING: { en: 'Illegal Dumping / Overflow', bn: 'অবৈধভাবে বর্জ্য ফেলা' },
    IMPROPER_SEPARATION_WARNING: { en: 'Improper Separation Notice', bn: 'বর্জ্য পৃথক না করার নোটিশ' },
    EQUIPMENT_DAMAGE: { en: 'Damaged Bin / Infrastructure', bn: 'বিন বা পরিকাঠামো ক্ষতিগ্রস্ত' },
    OTHER: { en: 'Other Issue', bn: 'অন্যান্য সমস্যা' },
  },
};

export const API_ERROR_TRANSLATIONS: Record<string, Record<Locale, string>> = {
  INVALID_CREDENTIALS: {
    en: 'Invalid credentials provided. Please check your phone/email and password.',
    bn: 'ভুল তথ্য দেওয়া হয়েছে। অনুগ্রহ করে আপনার ফোন/ইমেইল ও পাসওয়ার্ড যাচাই করুন।',
  },
  AUTHENTICATION_REQUIRED: {
    en: 'Your session has expired. Please log in again.',
    bn: 'আপনার সেশনের মেয়াদ শেষ হয়েছে। অনুগ্রহ করে পুনরায় লগইন করুন।',
  },
  ACCESS_DENIED: {
    en: 'Access denied. You do not have permission to perform this action.',
    bn: 'অনুমতি অস্বীকৃত। এই কাজটি করার ক্ষমতা আপনার অ্যাকাউন্টের নেই।',
  },
  VALIDATION_ERROR: {
    en: 'Form validation failed. Please check input requirements.',
    bn: 'তথ্য যাচাইকরণ ব্যর্থ হয়েছে। অনুগ্রহ করে ইনপুটগুলো পরীক্ষা করুন।',
  },
  RESOURCE_NOT_FOUND: {
    en: 'The requested resource or record was not found.',
    bn: 'অনুরোধকৃত তথ্য বা রেকর্ডটি পাওয়া যায়নি।',
  },
  DUPLICATE_RESOURCE: {
    en: 'A record with these details already exists.',
    bn: 'এই তথ্যের একটি রেকর্ড ইতোমধ্যে বিদ্যমান।',
  },
  ACTIVE_PICKUP_EXISTS: {
    en: 'You already have an active pickup request pending collection.',
    bn: 'আপনার একটি সক্রিয় বর্জ্য সংগ্রহ অনুরোধ ইতোমধ্যে প্রক্রিয়াধীন রয়েছে।',
  },
  VAN_CAPACITY_EXCEEDED: {
    en: 'The pedal van does not have sufficient remaining load capacity.',
    bn: 'পেডাল ভ্যানে পর্যাপ্ত ধারণক্ষমতা অবশিষ্ট নেই।',
  },
  QR_ALREADY_CONFIRMED: {
    en: 'This household pickup has already been verified and confirmed.',
    bn: 'এই বাসাবাড়ির বর্জ্য সংগ্রহ ইতোমধ্যে নিশ্চিত করা হয়েছে।',
  },
  GPS_REQUIRED: {
    en: 'GPS location access is required to verify household pickup.',
    bn: 'বাসাবাড়ির সংগ্রহ যাচাই করতে জিপিএস লোকেশন অনুমতি প্রয়োজন।',
  },
  INTERNAL_SERVER_ERROR: {
    en: 'An unexpected system error occurred. Please try again shortly.',
    bn: 'একটি অপ্রত্যাশিত ত্রুটি ঘটেছে। অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন।',
  },
};

export function translateEnumHelper(enumType: string, value: string, locale: Locale): string {
  if (!value) return '';
  const typeMap = ENUM_TRANSLATIONS[enumType];
  if (typeMap && typeMap[value]) {
    return typeMap[value][locale] || typeMap[value].en;
  }
  // Fallback to formatted string
  return value.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
}

export function translateErrorHelper(errorCode?: string | null, locale: Locale = 'en'): string {
  if (!errorCode) return API_ERROR_TRANSLATIONS.INTERNAL_SERVER_ERROR[locale];
  if (API_ERROR_TRANSLATIONS[errorCode]) {
    return API_ERROR_TRANSLATIONS[errorCode][locale];
  }
  return errorCode;
}
