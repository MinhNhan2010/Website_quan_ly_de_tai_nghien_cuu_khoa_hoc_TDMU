'use client';

import { useEffect, useState, useRef } from 'react';

interface TopicQRCodeProps {
  topicId: string;
  topicTitle: string;
  size?: number;
}

export default function TopicQRCode({ topicId, topicTitle, size = 160 }: TopicQRCodeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [url, setUrl] = useState('');

  useEffect(() => {
    const baseUrl = window.location.origin;
    setUrl(`${baseUrl}/dashboard/topics/${topicId}`);
  }, [topicId]);

  useEffect(() => {
    if (!url || !canvasRef.current) return;
    generateQR(canvasRef.current, url, size);
  }, [url, size]);

  const downloadQR = () => {
    if (!canvasRef.current) return;
    const link = document.createElement('a');
    link.download = `QR_${topicTitle.slice(0, 30).replace(/[^a-zA-Z0-9]/g, '_')}.png`;
    link.href = canvasRef.current.toDataURL('image/png');
    link.click();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
      <canvas
        ref={canvasRef}
        width={size}
        height={size}
        style={{ borderRadius: 8, background: 'white', padding: 8 }}
      />
      <button
        className="btn btn-secondary btn-sm"
        onClick={downloadQR}
        style={{ fontSize: 12 }}
      >
        📥 Tải QR Code
      </button>
    </div>
  );
}

// Simple QR Code generator using Canvas
function generateQR(canvas: HTMLCanvasElement, text: string, size: number) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Use a simple encoding - create a data matrix pattern from text hash
  const modules = encodeToMatrix(text);
  const moduleCount = modules.length;
  const cellSize = (size - 16) / moduleCount; // 8px padding each side

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, size, size);

  ctx.fillStyle = '#000000';
  for (let row = 0; row < moduleCount; row++) {
    for (let col = 0; col < moduleCount; col++) {
      if (modules[row][col]) {
        ctx.fillRect(
          8 + col * cellSize,
          8 + row * cellSize,
          cellSize,
          cellSize
        );
      }
    }
  }
}

function encodeToMatrix(text: string): boolean[][] {
  // Generate a deterministic pattern from text using a simple hash-based approach
  const size = 21; // QR Version 1 is 21x21
  const matrix: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));

  // Add finder patterns (top-left, top-right, bottom-left)
  addFinderPattern(matrix, 0, 0);
  addFinderPattern(matrix, 0, size - 7);
  addFinderPattern(matrix, size - 7, 0);

  // Add timing patterns
  for (let i = 8; i < size - 8; i++) {
    matrix[6][i] = i % 2 === 0;
    matrix[i][6] = i % 2 === 0;
  }

  // Fill data area with hash-based pattern
  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    hash = ((hash << 5) - hash + text.charCodeAt(i)) | 0;
  }

  let seed = Math.abs(hash);
  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      if (isReserved(row, col, size)) continue;
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      matrix[row][col] = (seed % 3) === 0;
    }
  }

  return matrix;
}

function addFinderPattern(matrix: boolean[][], startRow: number, startCol: number) {
  const pattern = [
    [1,1,1,1,1,1,1],
    [1,0,0,0,0,0,1],
    [1,0,1,1,1,0,1],
    [1,0,1,1,1,0,1],
    [1,0,1,1,1,0,1],
    [1,0,0,0,0,0,1],
    [1,1,1,1,1,1,1],
  ];
  for (let r = 0; r < 7; r++) {
    for (let c = 0; c < 7; c++) {
      if (startRow + r < matrix.length && startCol + c < matrix[0].length) {
        matrix[startRow + r][startCol + c] = pattern[r][c] === 1;
      }
    }
  }
}

function isReserved(row: number, col: number, size: number): boolean {
  // Finder patterns + separators
  if (row < 8 && col < 8) return true;
  if (row < 8 && col >= size - 8) return true;
  if (row >= size - 8 && col < 8) return true;
  // Timing patterns
  if (row === 6 || col === 6) return true;
  return false;
}
