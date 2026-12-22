import type { BusinessException, BusinessHours, OrderStatus } from '@/types/database';

export function formatUzs(amount: number): string {
  const rounded = Math.round(amount);
  const formatted = rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return `${formatted} söm`;
}

export function formatPhoneHref(phone: string): string {
  const digits = phone.replace(/[^\d+]/g, '');
  return `tel:${digits.startsWith('+') ? digits : `+${digits}`}`;
}

export function normalizeUzbekPhone(input: string): string | null {
  const trimmed = input.trim();
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length === 9) {
    return `+998${digits}`;
  }
  if (digits.length === 12 && digits.startsWith('998')) {
    return `+${digits}`;
  }
  if (trimmed.startsWith('+') && !digits.startsWith('998') && digits.length >= 10 && digits.length <= 15) {
    return `+${digits}`;
  }
  return null;
}

export function formatUzbekPhoneInput(raw: string, prev?: string): string {
  const trimmedStart = raw.replace(/^\s+/, '');
  const digits = trimmedStart.replace(/\D/g, '');

  // Allow international numbers if user explicitly types/pastes + followed by non-998 code
  if (trimmedStart.startsWith('+') && !trimmedStart.startsWith('+998') && !'+998'.startsWith(trimmedStart)) {
    return `+${digits.slice(0, 15)}`;
  }

  let local = '';
  if (trimmedStart.startsWith('+998') || (trimmedStart.startsWith('+') && digits.startsWith('998'))) {
    local = digits.slice(3, 12);
  } else if (digits.length >= 10 && digits.startsWith('998')) {
    local = digits.slice(3, 12);
  } else if (digits === '998' && trimmedStart.startsWith('+')) {
    local = '';
  } else {
    local = digits.slice(0, 9);
  }

  const isDeleting = typeof prev === 'string' && raw.length < prev.length;

  // If user pressed Backspace right after an auto-inserted space (e.g. "+998 99 "),
  // remove the space AND the last digit so deleting never feels stuck.
  if (
    isDeleting &&
    typeof prev === 'string' &&
    prev.length > 5 &&
    prev.endsWith(' ') &&
    raw === prev.slice(0, -1) &&
    local.length > 0
  ) {
    local = local.slice(0, -1);
  }

  if (local.length === 0) {
    return '+998 ';
  }

  if (isDeleting) {
    if (local.length <= 2) return `+998 ${local}`;
    if (local.length <= 5) return `+998 ${local.slice(0, 2)} ${local.slice(2)}`;
    if (local.length <= 7) return `+998 ${local.slice(0, 2)} ${local.slice(2, 5)} ${local.slice(5)}`;
    return `+998 ${local.slice(0, 2)} ${local.slice(2, 5)} ${local.slice(5, 7)} ${local.slice(7, 9)}`;
  }

  // Forward typing / pasting: automatically open spaces after 2, 5, and 7 local digits
  if (local.length === 1) return `+998 ${local}`;
  if (local.length === 2) return `+998 ${local} `;
  if (local.length < 5) return `+998 ${local.slice(0, 2)} ${local.slice(2)}`;
  if (local.length === 5) return `+998 ${local.slice(0, 2)} ${local.slice(2, 5)} `;
  if (local.length < 7) return `+998 ${local.slice(0, 2)} ${local.slice(2, 5)} ${local.slice(5)}`;
  if (local.length === 7) {
    return `+998 ${local.slice(0, 2)} ${local.slice(2, 5)} ${local.slice(5, 7)} `;
  }
  return `+998 ${local.slice(0, 2)} ${local.slice(2, 5)} ${local.slice(5, 7)} ${local.slice(7, 9)}`;
}

export function formatUzbekPhoneDisplay(normalized: string): string {
  const digits = normalized.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('998')) {
    const p1 = digits.slice(3, 5);
    const p2 = digits.slice(5, 8);
    const p3 = digits.slice(8, 10);
    const p4 = digits.slice(10, 12);
    return `+998 ${p1} ${p2} ${p3} ${p4}`;
  }
  return normalized;
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  new: 'Yangi buyurtma',
  confirmed: 'Tasdiqlandi',
  preparing: 'Tayyorlanmoqda',
  ready: 'Tayyor',
  delivering: 'Yetkazib berilmoqda',
  completed: 'Yakunlandi',
  cancelled: 'Bekor qilindi',
};

export const ORDER_STATUS_COLORS: Record<OrderStatus, string> = {
  new: 'bg-[#D9A441]/20 text-[#F4C76B] border-[#D9A441]/40',
  confirmed: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  preparing: 'bg-[#AC4514]/25 text-[#F4A261] border-[#C65A1E]/40',
  ready: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  delivering: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
  completed: 'bg-emerald-600/20 text-emerald-200 border-emerald-500/40',
  cancelled: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
};

export const IMAGE_SOURCE_LABELS: Record<string, string> = {
  original_photo: 'Asl restoran surati',
  generated_illustration: 'Illyustratsiya (vaqtinçalik)',
  licensed_stock: 'Litsenziyalangan surat',
  temporary_placeholder: 'Vaqtinçalik surat',
};

function parseMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

export interface OpeningStatusResult {
  isOpen: boolean;
  labelUz: string;
  detailUz: string;
  isNearClosing: boolean;
}

export function getTashkentOpeningStatus(
  hours: BusinessHours[],
  exceptions: BusinessException[],
  isTemporarilyClosed: boolean,
  temporaryClosureNote: string | null,
  lastOrderCutoffMinutes: number = 30,
  nowDate: Date = new Date()
): OpeningStatusResult {
  if (isTemporarilyClosed) {
    return {
      isOpen: false,
      labelUz: 'Hozir yopiq',
      detailUz: temporaryClosureNote || 'Vaqtinçalik tanaffus. Tafsilotlar uçun qönğiroq qiling.',
      isNearClosing: false,
    };
  }

  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Tashkent',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    weekday: 'short',
  });

  const parts = formatter.formatToParts(nowDate);
  const getPart = (type: string) => parts.find((p) => p.type === type)?.value || '';
  const dateStr = `${getPart('year')}-${getPart('month')}-${getPart('day')}`;
  const hourNum = Number(getPart('hour')) % 24;
  const minNum = Number(getPart('minute'));
  const currentMins = hourNum * 60 + minNum;

  const weekdayMap: Record<string, number> = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
  };
  const dayOfWeek = weekdayMap[getPart('weekday')] ?? 0;

  const todayException = exceptions.find((ex) => ex.exception_date === dateStr);
  if (todayException) {
    if (todayException.is_closed) {
      return {
        isOpen: false,
        labelUz: 'Hozir yopiq',
        detailUz: todayException.note_uz || `${todayException.title_uz} munosabati bilan yopiq`,
        isNearClosing: false,
      };
    }
    if (todayException.open_time && todayException.close_time) {
      const openM = parseMinutes(todayException.open_time);
      const closeM = parseMinutes(todayException.close_time);
      const isOpen = currentMins >= openM && currentMins < closeM;
      return {
        isOpen,
        labelUz: isOpen ? 'Hozir oçiq' : 'Hozir yopiq',
        detailUz: `${todayException.title_uz}: ${todayException.open_time} – ${todayException.close_time}`,
        isNearClosing: isOpen && closeM - currentMins <= lastOrderCutoffMinutes,
      };
    }
  }

  const todayHours = hours.find((h) => h.day_of_week === dayOfWeek);
  if (!todayHours || todayHours.is_closed) {
    return {
      isOpen: false,
      labelUz: 'Hozir yopiq',
      detailUz: 'Bugun dam oliş kuni',
      isNearClosing: false,
    };
  }

  const openM = parseMinutes(todayHours.open_time);
  const closeM = parseMinutes(todayHours.close_time);

  if (todayHours.lunch_break_start && todayHours.lunch_break_end) {
    const lStart = parseMinutes(todayHours.lunch_break_start);
    const lEnd = parseMinutes(todayHours.lunch_break_end);
    if (currentMins >= lStart && currentMins < lEnd) {
      return {
        isOpen: false,
        labelUz: 'Hozir yopiq',
        detailUz: `Tushlik tanaffusi (${todayHours.lunch_break_start} – ${todayHours.lunch_break_end})`,
        isNearClosing: false,
      };
    }
  }

  const isOpen = currentMins >= openM && currentMins < closeM;
  const isNearClosing = isOpen && closeM - currentMins <= lastOrderCutoffMinutes;

  return {
    isOpen,
    labelUz: isOpen ? 'Hozir oçiq' : 'Hozir yopiq',
    detailUz: isNearClosing
      ? `Yopilişiga ${closeM - currentMins} daqiqa qoldi. Oxirgi buyurtmalarni telefon orqali aniqlaştiring.`
      : `Har kuni ${todayHours.open_time} – ${todayHours.close_time}`,
    isNearClosing,
  };
}
