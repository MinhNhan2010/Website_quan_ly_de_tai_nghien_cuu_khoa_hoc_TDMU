'use client';

import { useState } from 'react';

interface CitationModalProps {
  isOpen: boolean;
  onClose: () => void;
  topic: {
    title: string;
    owner?: { name: string };
    year: number;
    field?: string;
    department?: { name: string };
    advisor?: { name: string };
    members?: { user: { name: string } }[];
  };
}

type CitationFormat = 'APA' | 'MLA' | 'IEEE';

export default function CitationModal({ isOpen, onClose, topic }: CitationModalProps) {
  const [copiedFormat, setCopiedFormat] = useState<string | null>(null);

  if (!isOpen) return null;

  const authors = getAuthors(topic);
  const citations = {
    APA: generateAPA(authors, topic),
    MLA: generateMLA(authors, topic),
    IEEE: generateIEEE(authors, topic),
  };

  const copyToClipboard = async (format: CitationFormat) => {
    await navigator.clipboard.writeText(citations[format]);
    setCopiedFormat(format);
    setTimeout(() => setCopiedFormat(null), 2000);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: 650 }}>
        <div className="modal-header">
          <h2>📎 Trích dẫn nhanh</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <p style={{ color: 'var(--text-muted)', fontSize: 13, marginBottom: 20 }}>
          Chọn định dạng trích dẫn phù hợp và nhấn sao chép.
        </p>

        {(['APA', 'MLA', 'IEEE'] as CitationFormat[]).map(format => (
          <div key={format} style={{
            marginBottom: 16,
            padding: '16px 20px',
            background: 'var(--bg-glass)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-md)',
          }}>
            <div style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              marginBottom: 10,
            }}>
              <span style={{
                fontSize: 12, fontWeight: 700, textTransform: 'uppercase',
                letterSpacing: 1, color: 'var(--accent-primary)',
              }}>
                {format}
              </span>
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => copyToClipboard(format)}
                style={{ fontSize: 11, padding: '4px 12px' }}
              >
                {copiedFormat === format ? '✅ Đã sao chép!' : '📋 Sao chép'}
              </button>
            </div>
            <p style={{
              fontSize: 13, lineHeight: 1.7, color: 'var(--text-secondary)',
              fontFamily: "'Georgia', serif", fontStyle: 'italic',
              whiteSpace: 'pre-wrap', wordBreak: 'break-word',
            }}>
              {citations[format]}
            </p>
          </div>
        ))}

        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Đóng</button>
        </div>
      </div>
    </div>
  );
}

function getAuthors(topic: any): string[] {
  const authors: string[] = [];
  if (topic.owner?.name) authors.push(topic.owner.name);
  if (topic.members) {
    topic.members.forEach((m: any) => {
      if (m.user?.name && !authors.includes(m.user.name)) {
        authors.push(m.user.name);
      }
    });
  }
  return authors.length > 0 ? authors : ['Không rõ tác giả'];
}

function generateAPA(authors: string[], topic: any): string {
  // APA: Author, A. A., & Author, B. B. (Year). Title. Institution.
  const authorStr = authors.length <= 2
    ? authors.join(' & ')
    : `${authors.slice(0, -1).join(', ')} & ${authors[authors.length - 1]}`;
  const dept = topic.department?.name ? `. ${topic.department.name}` : '';
  return `${authorStr} (${topic.year}). ${topic.title}. Trường Đại học Thủ Dầu Một${dept}.`;
}

function generateMLA(authors: string[], topic: any): string {
  // MLA: Author(s). "Title." Institution, Year.
  const authorStr = authors.length === 1
    ? authors[0]
    : authors.length === 2
      ? `${authors[0]} and ${authors[1]}`
      : `${authors[0]} et al.`;
  return `${authorStr}. "${topic.title}." Trường Đại học Thủ Dầu Một, ${topic.year}.`;
}

function generateIEEE(authors: string[], topic: any): string {
  // IEEE: [1] A. Author, "Title," Institution, Year.
  const authorStr = authors.join(', ');
  const dept = topic.department?.name ? `, ${topic.department.name}` : '';
  return `[1] ${authorStr}, "${topic.title}," Trường Đại học Thủ Dầu Một${dept}, ${topic.year}.`;
}
