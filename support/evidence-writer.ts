import * as fs from 'fs';
import * as path from 'path';

const REPORT_PATH = path.resolve(__dirname, '../reports/evaluation-evidence.md');

const SECTION_ORDER = [
  'pos_consistency',
  'fefo_and_dashboard',
  'forecast_7d',
  'chatbot_20q',
  'intent_router',
] as const;

export type EvidenceSectionKey = (typeof SECTION_ORDER)[number];

const HEADER = `# Bukti Evaluasi End-to-End Sistem Tumbass (Otomatis via Playwright-BDD)

Dokumen ini dihasilkan secara otomatis oleh eksekusi live suite \`@evaluation\` terhadap stack Tumbass (\`PostgreSQL\`, \`NestJS Backend\`, \`FastAPI AI Service\`, dan \`Vite Frontend\`).

---
`;

export function writeEvidenceSection(
  key: EvidenceSectionKey,
  markdownBlock: string,
): void {
  fs.mkdirSync(path.dirname(REPORT_PATH), { recursive: true });

  const startMarker = `<!-- SECTION:${key}:START -->`;
  const endMarker = `<!-- SECTION:${key}:END -->`;
  const wrapped = `${startMarker}\n${markdownBlock.trim()}\n${endMarker}`;

  let existing = fs.existsSync(REPORT_PATH)
    ? fs.readFileSync(REPORT_PATH, 'utf-8')
    : HEADER;

  const escapedStart = startMarker.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const escapedEnd = endMarker.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const blockRegex = new RegExp(`${escapedStart}[\\s\\S]*?${escapedEnd}`, 'm');

  if (blockRegex.test(existing)) {
    existing = existing.replace(blockRegex, wrapped);
  } else {
    existing = `${existing.trimEnd()}\n\n${wrapped}\n`;
  }

  fs.writeFileSync(REPORT_PATH, existing, 'utf-8');
}
