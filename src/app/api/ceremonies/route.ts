import { NextRequest, NextResponse } from 'next/server';
import { createCeremonyInquiry } from '@/lib/db/repository';
import { formatUzbekPhoneDisplay, normalizeUzbekPhone } from '@/lib/format';
import { checkRateLimit } from '@/lib/rate-limit';

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
    if (!checkRateLimit(`ceremony:${ip}`, 8, 60_000)) {
      return NextResponse.json(
        { error: 'Juda ko‘p so‘rov yuborildi. Birozdan so‘ng qayta urinib ko‘ring.' },
        { status: 429 }
      );
    }

    const body = (await req.json()) as {
      customerName?: string;
      customerPhone?: string;
      eventDate?: string;
      guestCount?: number;
      note?: string;
    };

    const customerName = (body.customerName || '').trim();
    if (customerName.length < 2 || customerName.length > 100) {
      return NextResponse.json({ error: 'Ismingizni kiriting.' }, { status: 400 });
    }

    const normalizedPhone = normalizeUzbekPhone(body.customerPhone || '');
    if (!normalizedPhone) {
      return NextResponse.json({ error: 'Telefon raqamingizni to‘g‘ri kiriting.' }, { status: 400 });
    }

    const eventDate = (body.eventDate || '').trim();
    if (!eventDate || eventDate.length > 50) {
      return NextResponse.json({ error: 'Marosim sanasini kiriting.' }, { status: 400 });
    }

    const guestCount = Number(body.guestCount);
    if (!Number.isFinite(guestCount) || guestCount < 10 || guestCount > 5000) {
      return NextResponse.json({ error: 'Mehmonlar sonini to‘g‘ri kiriting (10 – 5000).' }, { status: 400 });
    }

    const inquiry = await createCeremonyInquiry({
      customerName,
      customerPhone: formatUzbekPhoneDisplay(normalizedPhone),
      eventDate,
      guestCount: Math.round(guestCount),
      note: body.note?.slice(0, 500) || null,
    });

    return NextResponse.json({ ok: true, id: inquiry.id }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: 'Xatolik yuz berdi. Iltimos, qayta urinib ko‘ring.' },
      { status: 500 }
    );
  }
}
