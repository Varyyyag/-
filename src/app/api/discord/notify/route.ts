import { NextResponse } from 'next/server';
import { sendImperialWebhook, type WebhookChannelKey } from '@/lib/discord/webhooks';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const channel = (body.channel || 'igsh') as WebhookChannelKey;
    const title = String(body.title || 'Уведомление АСС «СКИПЕТР»');
    const description = body.description ? String(body.description) : undefined;
    const color = (body.color || 'gold') as 'gold' | 'green' | 'red';
    const fields = Array.isArray(body.fields) ? body.fields : [];

    const sent = await sendImperialWebhook({
      channel,
      title,
      description,
      color,
      fields,
    });

    return NextResponse.json({ ok: true, sent });
  } catch (err: any) {
    return NextResponse.json({ ok: false, error: err?.message || 'Error' }, { status: 400 });
  }
}
