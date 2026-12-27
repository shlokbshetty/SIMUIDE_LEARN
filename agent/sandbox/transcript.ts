/** Saves a chat with Pico as a Markdown file. */
import { downloadText, fileNameFor } from '@/lib/browserFiles';
import type { ChatMessage } from './useTutor';

const time = (at: number) => new Date(at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

export function toTranscript(messages: ChatMessage[], projectName: string, now = Date.now()): string {
  const lines = [`# Pico chat: ${projectName}`, '', `Saved ${new Date(now).toLocaleString()}`, ''];
  for (const m of messages) {
    if (!m.text && !m.steps?.length) continue;
    lines.push(`## ${m.role === 'user' ? 'You' : 'Pico'} · ${time(m.at)}${m.spoken ? ' · by voice' : ''}`, '');
    if (m.text) lines.push(m.text, '');
    for (const step of m.steps ?? []) lines.push(`- ${step.ok ? '✓' : '✗'} ${step.label}`);
    if (m.steps?.length) lines.push('');
    if (m.offer?.code) lines.push('```cpp', m.offer.code.trimEnd(), '```', '');
  }
  return `${lines.join('\n').trimEnd()}\n`;
}

export function downloadTranscript(messages: ChatMessage[], projectName: string): void {
  const day = new Date().toLocaleDateString('sv'); // 2026-01-31
  downloadText(toTranscript(messages, projectName), `${fileNameFor(`pico-${projectName}-${day}`)}.md`, 'text/markdown');
}
