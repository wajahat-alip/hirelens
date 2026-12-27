/**
 * Real client-side PDF, TXT, and MD resume parser powered by pdfjs-dist.
 * Configures the pdf.js worker via Vite `?url` asset import so it runs
 * offline and cleanly in dev and production builds without external CDNs.
 */
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

const SUPPORTED_EXTENSIONS = ['pdf', 'txt', 'md'];

function getExtension(fileName = '') {
  const parts = fileName.toLowerCase().split('.');
  return parts.length > 1 ? parts.pop() : '';
}

/**
 * Extracts readable multi-line text from a PDF ArrayBuffer, preserving visual line breaks
 * using Y-coordinate clustering on each page.
 */
async function extractTextFromPdfBuffer(arrayBuffer) {
  const loadingTask = pdfjsLib.getDocument({
    data: new Uint8Array(arrayBuffer),
    useSystemFonts: true,
    isEvalSupported: false,
  });

  const pdfDoc = await loadingTask.promise;
  const pageTexts = [];

  for (let pageNum = 1; pageNum <= pdfDoc.numPages; pageNum += 1) {
    const page = await pdfDoc.getPage(pageNum);
    const content = await page.getTextContent();

    // Reconstruct logical lines from pdf.js text items using Y transform coordinate
    const lines = [];
    let currentLineY = null;
    let currentLineTokens = [];

    for (const item of content.items) {
      if (!('str' in item)) continue;
      const token = item.str;
      const y = Array.isArray(item.transform) ? Math.round(item.transform[5]) : null;

      if (currentLineY !== null && y !== null && Math.abs(y - currentLineY) > 3) {
        const joined = currentLineTokens.join(' ').replace(/\s+/g, ' ').trim();
        if (joined) lines.push(joined);
        currentLineTokens = [];
      }

      if (token.trim().length > 0) {
        currentLineTokens.push(token);
      }
      if (y !== null) currentLineY = y;

      if (item.hasEOL) {
        const joined = currentLineTokens.join(' ').replace(/\s+/g, ' ').trim();
        if (joined) lines.push(joined);
        currentLineTokens = [];
        currentLineY = null;
      }
    }

    if (currentLineTokens.length > 0) {
      const joined = currentLineTokens.join(' ').replace(/\s+/g, ' ').trim();
      if (joined) lines.push(joined);
    }

    pageTexts.push(lines.join('\n'));
  }

  await pdfDoc.destroy();
  return pageTexts.join('\n\n').trim();
}

/**
 * Parses a single File (.pdf, .txt, or .md) with structured error handling.
 */
export async function parseSingleResumeFile(file) {
  const ext = getExtension(file?.name);
  if (!SUPPORTED_EXTENSIONS.includes(ext)) {
    throw new Error(`Unsupported file format (.${ext || 'unknown'}). Upload .pdf, .txt, or .md files.`);
  }

  if (file.size === 0) {
    throw new Error('File is empty (0 bytes).');
  }

  if (file.size > 15 * 1024 * 1024) {
    throw new Error('File exceeds the 15 MB per-resume browser limit.');
  }

  let rawText = '';
  if (ext === 'pdf') {
    const buffer = await file.arrayBuffer();
    rawText = await extractTextFromPdfBuffer(buffer);
    if (!rawText || rawText.trim().length < 25) {
      throw new Error('No selectable text found in PDF (it may be a scanned image or password-protected).');
    }
  } else {
    rawText = (await file.text()).replace(/\r\n/g, '\n').trim();
    if (!rawText || rawText.length < 15) {
      throw new Error('Resume text file contains too little readable text.');
    }
  }

  return {
    id: `cand-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    fileName: file.name,
    fileType: ext,
    fileSizeBytes: file.size,
    charCount: rawText.length,
    uploadedAt: new Date().toISOString(),
    rawText,
  };
}

/**
 * Parses a batch of uploaded resume files concurrently/sequentially without crashing
 * the entire batch if one file fails. Emits real-time progress callbacks.
 */
export async function parseResumeBatch(files, onProgress) {
  const fileList = Array.from(files || []);
  const successes = [];
  const errors = [];

  for (let i = 0; i < fileList.length; i += 1) {
    const file = fileList[i];
    if (onProgress) {
      onProgress({
        currentIndex: i,
        completed: i,
        total: fileList.length,
        currentFileName: file.name,
        percent: Math.round((i / Math.max(fileList.length, 1)) * 100),
      });
    }

    try {
      const parsed = await parseSingleResumeFile(file);
      successes.push(parsed);
    } catch (err) {
      errors.push({
        fileName: file?.name || `File #${i + 1}`,
        reason: err instanceof Error ? err.message : 'Unable to parse resume file.',
      });
    }

    if (onProgress) {
      onProgress({
        currentIndex: i,
        completed: i + 1,
        total: fileList.length,
        currentFileName: file.name,
        percent: Math.round(((i + 1) / Math.max(fileList.length, 1)) * 100),
      });
    }
  }

  return { successes, errors };
}
