import { NextResponse } from 'next/server';
import { getPublicSiteData } from '@/lib/db/repository';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const data = await getPublicSiteData();
    return NextResponse.json(data, {
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch {
    return NextResponse.json(
      { error: 'Xatolik yuz berdi. Iltimos, qayta urinib ko‘ring.' },
      { status: 500 }
    );
  }
}
