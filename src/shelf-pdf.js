import { jsPDF } from 'jspdf';

const FORMAT_LABELS = {
  novel: 'Novel',
  manhwa: 'Manhwa',
  manhua: 'Manhua',
  manga: 'Manga',
  webnovel: 'Webnovel',
  'light-novel': 'Light Novel',
};

const DAY_LABELS = {
  mon: 'Mon',
  tue: 'Tue',
  wed: 'Wed',
  thu: 'Thu',
  fri: 'Fri',
  sat: 'Sat',
  sun: 'Sun',
};

const SHELF_SECTIONS = [
  { key: 'reading', title: 'On the Nightstand' },
  { key: 'tbr', title: 'Want to Read (TBR)' },
  { key: 'read', title: 'Already Read' },
  { key: 'dnf', title: 'Graveyard (DNF)' },
];

const PALETTE = {
  ink: [42, 36, 52],
  secondary: [100, 92, 114],
  muted: [138, 130, 150],
  accent: [158, 86, 108],
  hiatus: [148, 100, 48],
  paper: [250, 247, 245],
  rule: [228, 220, 226],
  ruleStrong: [208, 196, 205],
};

function cleanPdfText(raw) {
  if (raw === null || raw === undefined) return '';
  return String(raw)
    .replace(/[\u2018\u2019\u201A\u2032]/g, "'")
    .replace(/[\u201C\u201D\u201E\u2033]/g, '"')
    .replace(/\u2014/g, '--')
    .replace(/\u2013/g, '-')
    .replace(/\u2026/g, '...')
    .replace(/\u2022|\u00B7/g, ' | ')
    .replace(/\u2605|\u2606/g, '*')
    .replace(/\u00A0/g, ' ')
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    // Replace characters outside ISO-8859-1 that core PDF fonts cannot render
    .replace(/[^\x20-\x7E\xA0-\xFF\n]/g, '')
    .replace(/[ \t]+/g, ' ')
    .trim();
}

function formatIsoDateForFilename(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatReadableDate(date) {
  try {
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch {
    return formatIsoDateForFilename(date);
  }
}

function formatRating(val) {
  const num = Number(val);
  if (!Number.isFinite(num) || num <= 0) return '';
  const rounded = Math.round(num * 2) / 2;
  return Number.isInteger(rounded) ? `${rounded}/5` : `${rounded.toFixed(1)}/5`;
}

function formatRightMetric(book) {
  const parts = [];
  const ratingStr = formatRating(book.rating);
  if (ratingStr) parts.push(`Rated ${ratingStr}`);

  const cur = Math.max(0, Math.floor(Number(book.progressCurrent) || 0));
  const tot = Math.max(0, Math.floor(Number(book.progressTotal) || 0));
  if (cur > 0 || tot > 0) {
    parts.push(tot > 0 ? `Ch. ${cur}/${tot}` : `Ch. ${cur}`);
  }

  if (book.releaseStatus === 'hiatus' && book.format && book.format !== 'novel') {
    parts.push('On Hiatus');
  }

  return parts.join('  |  ');
}

function formatBookMetaLine(book) {
  const parts = [];
  const author = cleanPdfText(book.author) || 'Unknown Author';
  parts.push(author);

  const fmt = FORMAT_LABELS[book.format] || 'Novel';
  parts.push(book.isSeries ? `${fmt} (Series)` : fmt);

  if (book.format && book.format !== 'novel') {
    if (book.releaseStatus === 'ongoing') {
      const days = Array.isArray(book.updateDays)
        ? book.updateDays.map(d => DAY_LABELS[d]).filter(Boolean)
        : [];
      parts.push(days.length ? `Ongoing (${days.join(', ')})` : 'Ongoing');
    } else if (book.releaseStatus === 'hiatus') {
      parts.push('Hiatus');
    } else if (book.releaseStatus === 'completed') {
      parts.push('Completed');
    }
  }

  if (book.startedDate) parts.push(`Started ${cleanPdfText(book.startedDate)}`);
  if (book.finishedDate) parts.push(`Finished ${cleanPdfText(book.finishedDate)}`);

  const rereads = Math.max(0, Math.floor(Number(book.rereadCount) || 0));
  if (rereads > 0) parts.push(`Reread x${rereads}`);

  return parts.join('  |  ');
}

function formatTaxonomyLine(book) {
  const parts = [];
  const genres = Array.isArray(book.genres)
    ? book.genres.map(cleanPdfText).filter(Boolean)
    : [];
  if (genres.length) {
    parts.push(`Genres: ${genres.join(', ')}`);
  }
  const tropes = Array.isArray(book.tropes)
    ? book.tropes.map(cleanPdfText).filter(Boolean)
    : [];
  if (tropes.length) {
    parts.push(`Tropes: ${tropes.join(', ')}`);
  }
  return parts.join('  |  ');
}

export function exportPdfSummary(payload = {}) {
  const {
    readerName = 'Reader',
    scope = 'all',
    includeNotes = true,
    includeQuotes = true,
    books = [],
    quotes = [],
    stats = {},
    exportedAt = new Date(),
  } = payload;

  const exportDate = exportedAt instanceof Date ? exportedAt : new Date(exportedAt);
  const safeBooks = Array.isArray(books) ? books : [];
  const safeQuotes = Array.isArray(quotes) ? quotes : [];
  const isFavoritesOnly = scope === 'favorites';

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const pageWidth = doc.internal.pageSize.getWidth(); // 210mm
  const pageHeight = doc.internal.pageSize.getHeight(); // 297mm
  const marginX = 16;
  const contentWidth = pageWidth - marginX * 2; // 178mm
  const topStart = 18;
  const bottomLimit = pageHeight - 20; // leave room for footer

  let y = 14;

  const ensureSpace = neededHeight => {
    if (y + neededHeight > bottomLimit) {
      doc.addPage();
      y = topStart;
      return true;
    }
    return false;
  };

  /* ------------------------------------------------------------------------
     Page 1 Archival Masthead
     ------------------------------------------------------------------------ */
  const cleanName = cleanPdfText(readerName);
  const mastheadTitle = cleanName && cleanName.toLowerCase() !== 'reader'
    ? `${cleanName}'s Reading Nook`
    : 'the reading nook.';
  const mastheadSubtitle = isFavoritesOnly
    ? `Favorites & Finished Summary  |  Exported ${formatReadableDate(exportDate)}`
    : `Complete Shelf Backup & Archive  |  Exported ${formatReadableDate(exportDate)}`;

  doc.setFillColor(...PALETTE.paper);
  doc.rect(0, 0, pageWidth, 42, 'F');
  doc.setDrawColor(...PALETTE.ruleStrong);
  doc.setLineWidth(0.35);
  doc.line(0, 42, pageWidth, 42);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(...PALETTE.accent);
  doc.text('PERSONAL LIBRARY ARCHIVE', marginX, 14);

  doc.setFont('times', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(...PALETTE.ink);
  doc.text(mastheadTitle, marginX, 25);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...PALETTE.secondary);
  doc.text(mastheadSubtitle, marginX, 33);

  y = 50;

  /* ------------------------------------------------------------------------
     Summary KPI Strip
     ------------------------------------------------------------------------ */
  const totalCount = Number.isFinite(stats.totalCount) ? stats.totalCount : safeBooks.length;
  const readingCount = Number.isFinite(stats.readingCount)
    ? stats.readingCount
    : safeBooks.filter(b => b.status === 'reading').length;
  const tbrCount = Number.isFinite(stats.tbrCount)
    ? stats.tbrCount
    : safeBooks.filter(b => b.status === 'tbr').length;
  const finishedCount = Number.isFinite(stats.finishedCount)
    ? stats.finishedCount
    : safeBooks.filter(b => b.status === 'read').length;
  const avgRating = cleanPdfText(stats.avgRating || '--') || '--';
  const yearlyGoal = Number.isFinite(stats.yearlyGoal) ? stats.yearlyGoal : 12;
  const currentStreak = Number.isFinite(stats.currentStreak) ? stats.currentStreak : 0;
  const longestStreak = Number.isFinite(stats.longestStreak) ? stats.longestStreak : 0;

  const kpis = isFavoritesOnly
    ? [
        { label: 'FINISHED TITLES', value: String(finishedCount) },
        { label: 'AVG RATING', value: avgRating },
        { label: 'YEARLY GOAL', value: `${finishedCount} / ${yearlyGoal}` },
        { label: 'SAVED QUOTES', value: String(safeQuotes.length) },
      ]
    : [
        { label: 'TOTAL TITLES', value: String(totalCount) },
        { label: 'NIGHTSTAND', value: String(readingCount) },
        { label: 'WANT TO READ', value: String(tbrCount) },
        { label: 'FINISHED', value: String(finishedCount) },
      ];

  const colW = contentWidth / kpis.length;
  doc.setDrawColor(...PALETTE.rule);
  doc.setLineWidth(0.25);

  kpis.forEach((kpi, idx) => {
    const colX = marginX + idx * colW;
    if (idx > 0) {
      doc.line(colX, y - 2, colX, y + 11);
    }
    const textX = idx === 0 ? colX : colX + 4;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(...PALETTE.ink);
    doc.text(kpi.value, textX, y + 4);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.2);
    doc.setTextColor(...PALETTE.muted);
    doc.text(kpi.label, textX, y + 9.5);
  });

  y += 15.5;

  const secondarySummary = [
    `Avg Rating: ${avgRating}`,
    `Yearly Goal: ${finishedCount} of ${yearlyGoal}`,
    currentStreak > 0 ? `Reading Streak: ${currentStreak}d (Longest ${longestStreak}d)` : (longestStreak > 0 ? `Longest Streak: ${longestStreak}d` : null),
    includeQuotes && safeQuotes.length > 0 ? `Saved Quotes: ${safeQuotes.length}` : null,
  ].filter(Boolean).join('   |   ');

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  doc.setTextColor(...PALETTE.secondary);
  doc.text(secondarySummary, marginX, y);

  y += 4;
  doc.setDrawColor(...PALETTE.ruleStrong);
  doc.setLineWidth(0.3);
  doc.line(marginX, y, pageWidth - marginX, y);
  y += 8;

  /* ------------------------------------------------------------------------
     Section & Entry Helpers
     ------------------------------------------------------------------------ */
  let sectionIndex = 1;

  const drawSectionHeader = (title, countLabel) => {
    ensureSpace(26);
    const numPrefix = String(sectionIndex).padStart(2, '0');
    sectionIndex += 1;

    doc.setFont('times', 'bold');
    doc.setFontSize(13.5);
    doc.setTextColor(...PALETTE.ink);
    doc.text(`${numPrefix}. ${cleanPdfText(title)}`, marginX, y);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(...PALETTE.muted);
    doc.text(cleanPdfText(countLabel), pageWidth - marginX, y, { align: 'right' });

    y += 2.6;
    doc.setDrawColor(...PALETTE.accent);
    doc.setLineWidth(0.35);
    doc.line(marginX, y, pageWidth - marginX, y);
    y += 5.5;
  };

  const drawBookRow = (book, isLastInSection) => {
    const titleText = cleanPdfText(book.title) || 'Untitled';
    const rightMetric = formatRightMetric(book);
    const metaText = formatBookMetaLine(book);
    const taxonomyText = formatTaxonomyLine(book);

    const noteParts = [];
    if (includeNotes) {
      const cleanNote = cleanPdfText(book.note);
      if (cleanNote) noteParts.push(`"${cleanNote}"`);
      const cleanHiatus = book.releaseStatus === 'hiatus' ? cleanPdfText(book.hiatusNote) : '';
      if (cleanHiatus) noteParts.push(`Hiatus note: ${cleanHiatus}`);
    }
    const noteText = noteParts.join('  |  ');

    // Measure text blocks accurately before drawing so entries never split across pages
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.3);
    const rightMetricWidth = rightMetric ? Math.min(58, doc.getTextWidth(rightMetric) + 4) : 0;
    const titleMaxWidth = contentWidth - rightMetricWidth;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.2);
    const titleLines = doc.splitTextToSize(titleText, Math.max(80, titleMaxWidth));

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.3);
    const metaLines = doc.splitTextToSize(metaText, contentWidth);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    const taxLines = taxonomyText ? doc.splitTextToSize(taxonomyText, contentWidth) : [];

    doc.setFont('times', 'italic');
    doc.setFontSize(8.7);
    const noteLines = noteText ? doc.splitTextToSize(noteText, contentWidth - 2) : [];

    const rowHeight =
      titleLines.length * 4.5 +
      metaLines.length * 3.8 +
      (taxLines.length ? taxLines.length * 3.5 + 0.8 : 0) +
      (noteLines.length ? noteLines.length * 3.9 + 1.4 : 0) +
      4.5;

    ensureSpace(rowHeight);

    // Title + Right-aligned metric
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.2);
    doc.setTextColor(...PALETTE.ink);
    doc.text(titleLines, marginX, y);

    if (rightMetric) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.3);
      if (book.releaseStatus === 'hiatus' && book.format !== 'novel') {
        doc.setTextColor(...PALETTE.hiatus);
      } else if (Number(book.rating) > 0) {
        doc.setTextColor(...PALETTE.accent);
      } else {
        doc.setTextColor(...PALETTE.secondary);
      }
      doc.text(rightMetric, pageWidth - marginX, y, { align: 'right' });
    }

    y += titleLines.length * 4.5 + 0.4;

    // Metadata line
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.3);
    doc.setTextColor(...PALETTE.secondary);
    doc.text(metaLines, marginX, y);
    y += metaLines.length * 3.8;

    // Genres & Tropes
    if (taxLines.length) {
      y += 0.5;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.8);
      doc.setTextColor(...PALETTE.muted);
      doc.text(taxLines, marginX, y);
      y += taxLines.length * 3.5;
    }

    // Personal note / review
    if (noteLines.length) {
      y += 1.2;
      doc.setFont('times', 'italic');
      doc.setFontSize(8.7);
      doc.setTextColor(...PALETTE.ink);
      doc.text(noteLines, marginX + 1.5, y);
      y += noteLines.length * 3.9;
    }

    if (!isLastInSection) {
      y += 1.6;
      doc.setDrawColor(...PALETTE.rule);
      doc.setLineWidth(0.18);
      doc.line(marginX, y, pageWidth - marginX, y);
      y += 4.2;
    } else {
      y += 6.5;
    }
  };

  /* ------------------------------------------------------------------------
     Render Shelf Sections
     ------------------------------------------------------------------------ */
  let exportedBookCount = 0;

  if (isFavoritesOnly) {
    const favBooks = safeBooks
      .filter(b => b.status === 'read')
      .sort((a, b) => {
        const diff = (Number(b.rating) || 0) - (Number(a.rating) || 0);
        if (diff !== 0) return diff;
        return cleanPdfText(a.title).localeCompare(cleanPdfText(b.title));
      });

    drawSectionHeader(
      'Finished & Favorite Reads',
      `${favBooks.length} ${favBooks.length === 1 ? 'title' : 'titles'}`
    );

    if (!favBooks.length) {
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(9);
      doc.setTextColor(...PALETTE.muted);
      doc.text('No finished titles recorded yet.', marginX, y);
      y += 10;
    } else {
      favBooks.forEach((book, idx) => {
        drawBookRow(book, idx === favBooks.length - 1);
      });
      exportedBookCount = favBooks.length;
    }
  } else {
    let anyRendered = false;
    SHELF_SECTIONS.forEach(shelf => {
      const shelfBooks = safeBooks
        .filter(b => b.status === shelf.key)
        .sort((a, b) => {
          if (shelf.key === 'read') {
            const rDiff = (Number(b.rating) || 0) - (Number(a.rating) || 0);
            if (rDiff !== 0) return rDiff;
          }
          return cleanPdfText(a.title).localeCompare(cleanPdfText(b.title));
        });

      if (!shelfBooks.length) return;
      anyRendered = true;
      exportedBookCount += shelfBooks.length;

      drawSectionHeader(
        shelf.title,
        `${shelfBooks.length} ${shelfBooks.length === 1 ? 'title' : 'titles'}`
      );
      shelfBooks.forEach((book, idx) => {
        drawBookRow(book, idx === shelfBooks.length - 1);
      });
    });

    if (!anyRendered) {
      drawSectionHeader('Library Shelf', '0 titles');
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(9);
      doc.setTextColor(...PALETTE.muted);
      doc.text('Your reading nook is currently empty. Add titles to back them up here.', marginX, y);
      y += 10;
    }
  }

  /* ------------------------------------------------------------------------
     Optional Saved Quotes Section
     ------------------------------------------------------------------------ */
  let exportedQuoteCount = 0;
  if (includeQuotes && safeQuotes.length > 0) {
    drawSectionHeader(
      'Saved Quotes Vault',
      `${safeQuotes.length} ${safeQuotes.length === 1 ? 'quote' : 'quotes'}`
    );

    safeQuotes.forEach((q, idx) => {
      const quoteBody = cleanPdfText(q.text);
      if (!quoteBody) return;
      exportedQuoteCount += 1;

      const attrParts = [
        cleanPdfText(q.bookTitle) || 'Untitled',
        cleanPdfText(q.bookAuthor),
        cleanPdfText(q.speaker) ? `Spoken by ${cleanPdfText(q.speaker)}` : '',
        cleanPdfText(q.marker),
      ].filter(Boolean);
      const attrText = `-- ${attrParts.join('  |  ')}`;

      doc.setFont('times', 'italic');
      doc.setFontSize(9.5);
      const quoteLines = doc.splitTextToSize(`"${quoteBody}"`, contentWidth - 4);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      const attrLines = doc.splitTextToSize(attrText, contentWidth - 4);

      const blockHeight = quoteLines.length * 4.2 + attrLines.length * 3.6 + 6;
      ensureSpace(blockHeight);

      doc.setFont('times', 'italic');
      doc.setFontSize(9.5);
      doc.setTextColor(...PALETTE.ink);
      doc.text(quoteLines, marginX + 2, y);
      y += quoteLines.length * 4.2 + 0.8;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(...PALETTE.secondary);
      doc.text(attrLines, marginX + 2, y);
      y += attrLines.length * 3.6;

      if (idx < safeQuotes.length - 1) {
        y += 1.6;
        doc.setDrawColor(...PALETTE.rule);
        doc.setLineWidth(0.18);
        doc.line(marginX, y, pageWidth - marginX, y);
        y += 4.2;
      } else {
        y += 5;
      }
    });
  }

  /* ------------------------------------------------------------------------
     Running Footer on Every Page
     ------------------------------------------------------------------------ */
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i += 1) {
    doc.setPage(i);
    const footerY = pageHeight - 11;
    doc.setDrawColor(...PALETTE.rule);
    doc.setLineWidth(0.2);
    doc.line(marginX, footerY - 4, pageWidth - marginX, footerY - 4);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...PALETTE.muted);
    doc.text('the reading nook.  |  Personal Library Archive', marginX, footerY);
    doc.text(`Page ${i} of ${pageCount}`, pageWidth - marginX, footerY, { align: 'right' });
  }

  const dateSlug = formatIsoDateForFilename(exportDate);
  const filename = isFavoritesOnly
    ? `reading-nook-favorites-${dateSlug}.pdf`
    : `reading-nook-shelf-backup-${dateSlug}.pdf`;

  doc.save(filename);

  return {
    filename,
    pageCount,
    bookCount: exportedBookCount,
    quoteCount: exportedQuoteCount,
  };
}
