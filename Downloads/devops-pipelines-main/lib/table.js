'use strict';

/**
 * Format tabular data as an aligned plain-text or Markdown table.
 *
 * @param {string[]} headers
 * @param {Array<Array<unknown>>} rows
 * @param {{ markdown?: boolean }} [options]
 * @returns {string}
 */
function formatTable(headers, rows, options = {}) {
  const markdown = Boolean(options.markdown);
  const strHeaders = headers.map((h) => String(h));
  const strRows = rows.map((row) => strHeaders.map((_, idx) => String(row[idx] ?? '')));

  const widths = strHeaders.map((header, idx) => {
    const cellMax = strRows.reduce((max, r) => Math.max(max, r[idx].length), 0);
    return Math.max(header.length, cellMax);
  });

  const formatLine = (cells) => {
    const padded = cells.map((cell, idx) => cell.padEnd(widths[idx]));
    return markdown ? `| ${padded.join(' | ')} |` : padded.join('  ').trimEnd();
  };

  const separator = widths.map((w) => '-'.repeat(w));
  const sepLine = markdown ? `| ${separator.join(' | ')} |` : separator.join('  ');

  const lines = [formatLine(strHeaders), sepLine, ...strRows.map(formatLine)];
  return lines.join('\n');
}

module.exports = {
  formatTable,
};
