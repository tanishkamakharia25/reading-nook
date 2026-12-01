import React, { useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
  PieChart,
  Pie,
} from 'recharts';

const FORMAT_CONFIG = [
  { key: 'novel', label: 'Novels', short: 'Novel', light: '#C97890', dark: '#E49CB2' },
  { key: 'manhwa', label: 'Manhwa', short: 'Manhwa', light: '#6E8FC4', dark: '#8FB0E4' },
  { key: 'manhua', label: 'Manhua', short: 'Manhua', light: '#997CC2', dark: '#B99CE0' },
  { key: 'manga', label: 'Manga', short: 'Manga', light: '#D28C68', dark: '#E6A887' },
  { key: 'webnovel', label: 'Webnovels', short: 'Webnovel', light: '#5F9A8B', dark: '#82BBA9' },
  { key: 'light-novel', label: 'Light Novels', short: 'Light Novel', light: '#C69D59', dark: '#DFB977' },
];

const FORMAT_MAP = Object.fromEntries(FORMAT_CONFIG.map(f => [f.key, f]));

function inferBookFormat(book) {
  if (book && typeof book.format === 'string' && FORMAT_MAP[book.format]) {
    return book.format;
  }
  const genres = Array.isArray(book?.genres) ? book.genres : [];
  if (genres.includes('Manhwa')) return 'manhwa';
  if (genres.includes('Manhua')) return 'manhua';
  return 'novel';
}

function getBookCompletionYear(book, currentYear) {
  if (typeof book?.finishedDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(book.finishedDate.trim())) {
    return Number(book.finishedDate.trim().slice(0, 4));
  }
  const candidates = [book?.finishedAt, book?.updatedAt, book?.createdAt];
  for (const raw of candidates) {
    if (typeof raw === 'number' && Number.isFinite(raw) && raw > 946684800000) {
      return new Date(raw).getFullYear();
    }
    if (typeof raw === 'string' && raw.trim()) {
      const parsed = Date.parse(raw);
      if (Number.isFinite(parsed)) return new Date(parsed).getFullYear();
    }
  }
  // Legacy / sample finished books without an explicit date count toward current year
  return currentYear;
}

function CustomTooltip({ active, payload, isDark }) {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0]?.payload;
  if (!item) return null;

  const sampleTitles = Array.isArray(item.titles) ? item.titles.slice(0, 2) : [];
  const extraCount = Math.max(0, (item.titles?.length || 0) - sampleTitles.length);

  return (
    <div className={`fc-tooltip ${isDark ? 'is-dark' : ''}`}>
      <div className="fc-tooltip-head">
        <span className="fc-tooltip-dot" style={{ background: item.color }} />
        <span className="fc-tooltip-label">{item.label}</span>
      </div>
      <div className="fc-tooltip-metric mono-num">
        {item.count} {item.count === 1 ? 'title' : 'titles'} · {item.pct}%
      </div>
      {sampleTitles.length > 0 && (
        <div className="fc-tooltip-titles">
          {sampleTitles.join(', ')}
          {extraCount > 0 ? ` +${extraCount} more` : ''}
        </div>
      )}
    </div>
  );
}

function FormatDistributionChart({ books, activeFormat, isDark, onSelectFormat }) {
  const currentYear = new Date().getFullYear();
  const [scope, setScope] = useState('year'); // 'year' (finished this year) | 'all' (entire library)
  const [chartType, setChartType] = useState('bar'); // 'bar' | 'donut'

  const { scopedBooks, rows, totalCount, activeFormatsCount } = useMemo(() => {
    const safeBooks = Array.isArray(books) ? books : [];
    const filtered = scope === 'year'
      ? safeBooks.filter(b => b.status === 'read' && getBookCompletionYear(b, currentYear) === currentYear)
      : safeBooks;

    const counts = new Map();
    const titlesByFormat = new Map();
    FORMAT_CONFIG.forEach(f => {
      counts.set(f.key, 0);
      titlesByFormat.set(f.key, []);
    });

    filtered.forEach(book => {
      const key = inferBookFormat(book);
      counts.set(key, (counts.get(key) || 0) + 1);
      if (book.title) {
        titlesByFormat.get(key).push(book.title);
      }
    });

    const total = filtered.length;
    const built = FORMAT_CONFIG.map(cfg => {
      const count = counts.get(cfg.key) || 0;
      return {
        key: cfg.key,
        label: cfg.label,
        short: cfg.short,
        count,
        pct: total > 0 ? Math.round((count / total) * 100) : 0,
        color: isDark ? cfg.dark : cfg.light,
        titles: titlesByFormat.get(cfg.key) || [],
      };
    });

    const nonZero = built.filter(r => r.count > 0).sort((a, b) => b.count - a.count);
    return {
      scopedBooks: filtered,
      rows: nonZero,
      totalCount: total,
      activeFormatsCount: nonZero.length,
    };
  }, [books, scope, currentYear, isDark]);

  const axisInk = isDark ? '#B7ADC3' : '#574E64';
  const gridColor = isDark ? 'rgba(235, 224, 246, 0.1)' : 'rgba(44, 38, 54, 0.08)';
  const cursorFill = isDark ? 'rgba(228, 163, 182, 0.08)' : 'rgba(184, 107, 130, 0.08)';

  const handlePickFormat = key => {
    if (typeof onSelectFormat === 'function' && key) {
      onSelectFormat(key);
    }
  };

  const subtitleText = totalCount > 0
    ? scope === 'year'
      ? `${totalCount} ${totalCount === 1 ? 'title' : 'titles'} finished across ${activeFormatsCount} ${activeFormatsCount === 1 ? 'format' : 'formats'} in ${currentYear}`
      : `${totalCount} ${totalCount === 1 ? 'title' : 'titles'} shelved across ${activeFormatsCount} ${activeFormatsCount === 1 ? 'format' : 'formats'}`
    : scope === 'year'
      ? `No finished titles recorded in ${currentYear} yet`
      : 'Your shelf is empty right now';

  return (
    <div className="panel format-chart-panel">
      <div className="fc-header">
        <div className="fc-heading-group">
          <h2 className="fc-title">
            {scope === 'year' ? `${currentYear} reading mix` : 'Library format mix'}
          </h2>
          <p className="fc-subtitle">{subtitleText}</p>
        </div>

        <div className="fc-controls">
          <div className="fc-segmented" role="group" aria-label="Timeframe">
            <button
              type="button"
              className={`fc-seg-btn ${scope === 'year' ? 'active' : ''}`}
              onClick={() => setScope('year')}
            >
              Read in {currentYear}
            </button>
            <button
              type="button"
              className={`fc-seg-btn ${scope === 'all' ? 'active' : ''}`}
              onClick={() => setScope('all')}
            >
              All Shelves
            </button>
          </div>

          <div className="fc-segmented" role="group" aria-label="Chart style">
            <button
              type="button"
              className={`fc-seg-btn ${chartType === 'bar' ? 'active' : ''}`}
              onClick={() => setChartType('bar')}
            >
              Bars
            </button>
            <button
              type="button"
              className={`fc-seg-btn ${chartType === 'donut' ? 'active' : ''}`}
              onClick={() => setChartType('donut')}
            >
              Donut
            </button>
          </div>
        </div>
      </div>

      {totalCount === 0 ? (
        <div className="fc-empty">
          <p className="fc-empty-copy">
            {scope === 'year'
              ? `Finish and rate a novel, manhwa, manhua, or manga to see your ${currentYear} reading breakdown here.`
              : 'Add a few titles to your shelf to visualize your format distribution.'}
          </p>
          {scope === 'year' && Array.isArray(books) && books.length > 0 && (
            <button
              type="button"
              className="btn-secondary btn-compact"
              onClick={() => setScope('all')}
            >
              Preview all shelves ({books.length})
            </button>
          )}
        </div>
      ) : (
        <div className="fc-body">
          <div className="fc-chart-stage" aria-label="Format distribution chart">
            {chartType === 'bar' ? (
              <ResponsiveContainer width="100%" height={Math.max(176, rows.length * 40 + 28)}>
                <BarChart
                  data={rows}
                  layout="vertical"
                  margin={{ top: 6, right: 24, left: 4, bottom: 6 }}
                  barCategoryGap="24%"
                >
                  <CartesianGrid horizontal={false} stroke={gridColor} strokeDasharray="3 3" />
                  <XAxis
                    type="number"
                    allowDecimals={false}
                    tick={{ fill: axisInk, fontSize: 12, fontFamily: 'JetBrains Mono, monospace' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="label"
                    width={92}
                    tick={{ fill: axisInk, fontSize: 12.5, fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 500 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: cursorFill }}
                    content={<CustomTooltip isDark={isDark} />}
                  />
                  <Bar
                    dataKey="count"
                    radius={[0, 7, 7, 0]}
                    maxBarSize={24}
                    onClick={entry => handlePickFormat(entry?.key)}
                    style={{ cursor: 'pointer' }}
                  >
                    {rows.map(entry => {
                      const dimmed = activeFormat && activeFormat !== 'all' && activeFormat !== entry.key;
                      return (
                        <Cell
                          key={entry.key}
                          fill={entry.color}
                          fillOpacity={dimmed ? 0.34 : 0.95}
                        />
                      );
                    })}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="fc-donut-wrap">
                <ResponsiveContainer width="100%" height={210}>
                  <PieChart>
                    <Pie
                      data={rows}
                      dataKey="count"
                      nameKey="label"
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={88}
                      paddingAngle={rows.length > 1 ? 3 : 0}
                      stroke="none"
                      onClick={entry => handlePickFormat(entry?.key)}
                      style={{ cursor: 'pointer' }}
                    >
                      {rows.map(entry => {
                        const dimmed = activeFormat && activeFormat !== 'all' && activeFormat !== entry.key;
                        return (
                          <Cell
                            key={entry.key}
                            fill={entry.color}
                            fillOpacity={dimmed ? 0.34 : 0.95}
                          />
                        );
                      })}
                    </Pie>
                    <Tooltip content={<CustomTooltip isDark={isDark} />} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="fc-donut-center" aria-hidden="true">
                  <span className="fc-donut-total mono-num">{totalCount}</span>
                  <span className="fc-donut-caption">
                    {scope === 'year' ? `in ${currentYear}` : 'total'}
                  </span>
                </div>
              </div>
            )}
          </div>

          <div className="fc-breakdown-list" aria-label="Format counts">
            {rows.map(item => {
              const isSelected = activeFormat === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  className={`fc-breakdown-row ${isSelected ? 'is-selected' : ''}`}
                  onClick={() => handlePickFormat(item.key)}
                  title={`Filter shelves by ${item.label}`}
                >
                  <span className="fc-row-left">
                    <span className="fc-row-swatch" style={{ background: item.color }} aria-hidden="true" />
                    <span className="fc-row-name">{item.label}</span>
                  </span>
                  <span className="fc-row-right mono-num">
                    <span className="fc-row-count">{item.count}</span>
                    <span className="fc-row-sep" aria-hidden="true">·</span>
                    <span className="fc-row-pct">{item.pct}%</span>
                  </span>
                </button>
              );
            })}
            {activeFormat && activeFormat !== 'all' && (
              <button
                type="button"
                className="fc-clear-filter-btn"
                onClick={() => handlePickFormat('all')}
              >
                Show all formats
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

const roots = new WeakMap();

function render(container, props) {
  if (!container) return;
  let root = roots.get(container);
  if (!root) {
    root = createRoot(container);
    roots.set(container, root);
  }
  root.render(<FormatDistributionChart {...props} />);
}

export { render };
