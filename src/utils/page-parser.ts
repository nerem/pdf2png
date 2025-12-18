/**
 * Parses a page range string into an array of page numbers.
 *
 * @param rangeString - String like "1-5,7,10-12" representing page ranges
 * @returns Sorted array of unique page numbers
 * @throws Error if the range string format is invalid
 *
 * @example
 * parsePageRange("1-3,5") // returns [1, 2, 3, 5]
 * parsePageRange("7") // returns [7]
 * parsePageRange("10-12,2-4") // returns [2, 3, 4, 10, 11, 12]
 */
export function parsePageRange(rangeString: string): number[] {
  if (!rangeString || rangeString.trim() === '') {
    throw new Error('Page range cannot be empty');
  }

  const pages = new Set<number>();
  const parts = rangeString.split(',').map(p => p.trim());

  for (const part of parts) {
    if (part === '') {
      continue;
    }

    if (part.includes('-')) {
      // Handle range (e.g., "1-5")
      const [startStr, endStr] = part.split('-').map(s => s.trim());

      if (!startStr || !endStr) {
        throw new Error(`Invalid range format: "${part}". Expected format: "start-end"`);
      }

      const start = parseInt(startStr, 10);
      const end = parseInt(endStr, 10);

      if (isNaN(start) || isNaN(end)) {
        throw new Error(`Invalid range: "${part}". Both start and end must be numbers`);
      }

      if (start < 1 || end < 1) {
        throw new Error(`Invalid range: "${part}". Page numbers must be positive`);
      }

      if (start > end) {
        throw new Error(`Invalid range: "${part}". Start must be less than or equal to end`);
      }

      for (let i = start; i <= end; i++) {
        pages.add(i);
      }
    } else {
      // Handle single page (e.g., "7")
      const pageNum = parseInt(part, 10);

      if (isNaN(pageNum)) {
        throw new Error(`Invalid page number: "${part}". Must be a number`);
      }

      if (pageNum < 1) {
        throw new Error(`Invalid page number: "${part}". Page numbers must be positive`);
      }

      pages.add(pageNum);
    }
  }

  if (pages.size === 0) {
    throw new Error('No valid page numbers found in range');
  }

  // Convert to sorted array
  return Array.from(pages).sort((a, b) => a - b);
}
