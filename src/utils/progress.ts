import * as cliProgress from 'cli-progress';

/**
 * Progress bar wrapper for conversion process
 */
export class ProgressReporter {
  private bar: cliProgress.SingleBar | null = null;
  private total: number = 0;

  /**
   * Initialize and start the progress bar
   * @param total - Total number of pages to convert
   */
  start(total: number): void {
    this.total = total;
    this.bar = new cliProgress.SingleBar(
      {
        format: 'Converting [{bar}] {percentage}% | Page {value}/{total}',
        barCompleteChar: '\u2588',
        barIncompleteChar: '\u2591',
        hideCursor: true,
      },
      cliProgress.Presets.shades_classic
    );
    this.bar.start(total, 0);
  }

  /**
   * Update progress to current page number
   * @param current - Current page being processed
   */
  update(current: number): void {
    if (this.bar) {
      this.bar.update(current);
    }
  }

  /**
   * Stop and clean up the progress bar
   */
  stop(): void {
    if (this.bar) {
      this.bar.stop();
      this.bar = null;
    }
  }

  /**
   * Check if progress bar is currently active
   */
  isActive(): boolean {
    return this.bar !== null;
  }
}
