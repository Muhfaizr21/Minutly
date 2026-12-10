import { formatDurationMmSs } from "@/lib/meeting-upload";
import type { ActionItem, MeetingItem } from "@/types/user";

function escapeXml(raw: string): string {
  return raw
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i += 1) {
    crc ^= bytes[i];
    for (let bit = 0; bit < 8; bit += 1) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

interface ZipEntryInput {
  readonly path: string;
  readonly content: string;
}

function buildUncompressedZip(entries: readonly ZipEntryInput[]): Blob {
  const encoder = new TextEncoder();
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBytes = encoder.encode(entry.path);
    const dataBytes = encoder.encode(entry.content);
    const crc = crc32(dataBytes);

    const localHeader = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(localHeader.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true);
    lv.setUint16(8, 0, true);
    lv.setUint16(10, 0, true);
    lv.setUint16(12, 0, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, dataBytes.length, true);
    lv.setUint32(22, dataBytes.length, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    localHeader.set(nameBytes, 30);

    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(centralHeader.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, dataBytes.length, true);
    cv.setUint32(24, dataBytes.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    centralHeader.set(nameBytes, 46);

    localParts.push(localHeader, dataBytes);
    centralParts.push(centralHeader);
    offset += localHeader.length + dataBytes.length;
  }

  const centralSize = centralParts.reduce((acc, p) => acc + p.length, 0);
  const endRecord = new Uint8Array(22);
  const ev = new DataView(endRecord.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  const blobParts: BlobPart[] = [
    ...localParts.map((u) => new Uint8Array(u)),
    ...centralParts.map((u) => new Uint8Array(u)),
    new Uint8Array(endRecord),
  ];

  return new Blob(blobParts, {
    type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  });
}

function paragraphXml(text: string, bold = false, sizeHalfPt = 22): string {
  const rPr = `<w:rPr>${bold ? "<w:b/>" : ""}<w:sz w:val="${sizeHalfPt}"/></w:rPr>`;
  return `<w:p><w:r>${rPr}<w:t xml:space="preserve">${escapeXml(text)}</w:t></w:r></w:p>`;
}

export function exportMeetingToMarkdown(
  meeting: MeetingItem,
  todos: readonly ActionItem[],
): void {
  const lines = [
    `# ${meeting.title}`,
    `Folder: ${meeting.folder} | Tanggal: ${meeting.dateLabel} | Durasi: ${meeting.durationMinutes} mnt | Template: ${meeting.templateName}`,
    "",
    "## Ringkasan Eksekutif",
    meeting.summaryMd,
    "",
    "## Keputusan Rapat",
    ...meeting.decisions.map((d) => `- ${d}`),
    "",
    "## Action Items",
    ...todos.map(
      (t) =>
        `- [${t.status === "Done" ? "x" : " "}] ${t.title} (PIC: ${t.assigneeName}, Tenggat: ${t.dueShortLabel})`,
    ),
    "",
    "## Transkrip Rapat",
    ...meeting.transcript.map(
      (seg) =>
        `**[${formatDurationMmSs(seg.startSec)}] ${seg.speakerName}:** ${seg.text}`,
    ),
  ];

  const blob = new Blob([lines.join("\n")], { type: "text/markdown" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${meeting.id}-notulen.md`;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportMeetingToDocx(
  meeting: MeetingItem,
  todos: readonly ActionItem[],
): void {
  const bodyParagraphs: string[] = [
    paragraphXml(meeting.title, true, 32),
    paragraphXml(
      `${meeting.dateLabel} · ${meeting.durationMinutes} menit · Template: ${meeting.templateName}`,
      false,
      20,
    ),
    paragraphXml("", false, 20),
    paragraphXml("Ringkasan Eksekutif", true, 26),
    paragraphXml(meeting.summaryMd, false, 22),
    paragraphXml("", false, 20),
    paragraphXml("Keputusan Rapat", true, 26),
    ...(meeting.decisions.length > 0
      ? meeting.decisions.map((d) => paragraphXml(`• ${d}`, false, 22))
      : [paragraphXml("Belum ada keputusan tercatat.", false, 22)]),
    paragraphXml("", false, 20),
    paragraphXml("Daftar Action Items / To-Do", true, 26),
    ...(todos.length > 0
      ? todos.map((t) =>
          paragraphXml(
            `[${t.status}] ${t.title} — PIC: ${t.assigneeName} (${t.dueShortLabel})`,
            false,
            22,
          ),
        )
      : [paragraphXml("Belum ada Action Items.", false, 22)]),
    paragraphXml("", false, 20),
    paragraphXml("Transkrip Pembicara", true, 26),
    ...(meeting.transcript.length > 0
      ? meeting.transcript.map((seg) =>
          paragraphXml(
            `[${formatDurationMmSs(seg.startSec)}] ${seg.speakerName}: ${seg.text}`,
            false,
            20,
          ),
        )
      : [paragraphXml("Transkrip belum tersedia.", false, 20)]),
  ];

  const documentXml =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">` +
    `<w:body>${bodyParagraphs.join("")}<w:sectPr/></w:body></w:document>`;

  const contentTypesXml =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
    `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>` +
    `<Default Extension="xml" ContentType="application/xml"/>` +
    `<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>` +
    `</Types>`;

  const relsXml =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
    `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>` +
    `</Relationships>`;

  const blob = buildUncompressedZip([
    { path: "[Content_Types].xml", content: contentTypesXml },
    { path: "_rels/.rels", content: relsXml },
    { path: "word/document.xml", content: documentXml },
  ]);

  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${meeting.id}-notulen.docx`;
  a.click();
  URL.revokeObjectURL(url);
}
