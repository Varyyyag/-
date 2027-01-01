export type WebhookChannelKey = 'igsh' | 'iso' | 'isi' | 'isb' | 'alerts';

interface ImperialEmbedPayload {
  channel: WebhookChannelKey;
  title: string;
  description?: string;
  color?: 'gold' | 'green' | 'red';
  fields?: { name: string; value: string; inline?: boolean }[];
}

const COLOR_MAP: Record<'gold' | 'green' | 'red', number> = {
  gold: 0xc5a059,
  green: 0x2ecc71,
  red: 0xe74c3c,
};

const ENV_WEBHOOK_MAP: Record<WebhookChannelKey, string | undefined> = {
  igsh: process.env.DISCORD_WEBHOOK_IGSH,
  iso: process.env.DISCORD_WEBHOOK_ISO,
  isi: process.env.DISCORD_WEBHOOK_ISI,
  isb: process.env.DISCORD_WEBHOOK_ISB,
  alerts: process.env.DISCORD_WEBHOOK_ALERTS,
};

export async function sendImperialWebhook({
  channel,
  title,
  description,
  color = 'gold',
  fields = [],
}: ImperialEmbedPayload): Promise<boolean> {
  const webhookUrl = ENV_WEBHOOK_MAP[channel] || process.env.DISCORD_WEBHOOK_IGSH;
  if (!webhookUrl) return false;

  const body = {
    username: 'АСС «СКИПЕТР» // 8-е ОТО',
    embeds: [
      {
        title,
        description: description || undefined,
        color: COLOR_MAP[color],
        fields,
        footer: {
          text: '8-Е ОТО «ИМПЕРСКИЙ БЛОК» • ЕДИНЫЙ ЦИФРОВОЙ КОНТУР C4ISR',
        },
        timestamp: new Date().toISOString(),
      },
    ],
  };

  try {
    const res = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    return res.ok;
  } catch {
    return false;
  }
}
