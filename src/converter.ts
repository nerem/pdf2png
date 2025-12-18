import * as fs from 'fs';
import * as path from 'path';
import { pdfToPng } from 'pdf-to-png-converter';
import { ConversionOptions, ConversionResult } from './types';
import { ProgressReporter } from './utils/progress';

// Default DPI
const DEFAULT_OUTPUT_DPI = 150;

/**
 * Convert PDF pages to PNG images
 *
 * @param options - Conversion options including input PDF, output scheme, DPI, and page selection
 * @returns Result containing success status and list of created files
 */
export async function convertPdfToPng(
  options: ConversionOptions
): Promise<ConversionResult> {
  const {
    inputPdf,
    outputScheme,
    dpi = DEFAULT_OUTPUT_DPI,
    pages,
    showProgress = true,
  } = options;

  const filesCreated: string[] = [];
  const progress = new ProgressReporter();

  try {
    // Validate input file exists
    if (!fs.existsSync(inputPdf)) {
      throw new Error(`Input file not found: ${inputPdf}`);
    }

    // Determine which pages to convert
    let pagesToConvert: number[];

    if (pages && pages.length > 0) {
      // User specified specific pages
      pagesToConvert = pages;
    } else {
      // Convert all pages - need to get page count first
      // Do a quick conversion to determine total pages
      const allPages = await pdfToPng(inputPdf, {
        viewportScale: 1,
        verbosityLevel: 0,
      });
      const totalPagesInPdf = allPages.length;
      pagesToConvert = Array.from({ length: totalPagesInPdf }, (_, i) => i + 1);
    }

    // Ensure output directory exists
    const outputDir = path.dirname(outputScheme);
    if (outputDir && outputDir !== '.' && outputDir !== '') {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    // Start progress bar
    if (showProgress) {
      progress.start(pagesToConvert.length);
    }

    // Convert pages one at a time to show real-time progress
    for (let i = 0; i < pagesToConvert.length; i++) {
      const pageNumber = pagesToConvert[i];

      try {
        // Convert single page
        const pngPages = await pdfToPng(inputPdf, {
          viewportScale: dpi / 72, // Convert DPI to scale (PDF default is 72 DPI)
          pagesToProcess: [pageNumber],
          verbosityLevel: 0,
        });

        if (pngPages.length > 0 && pngPages[0].content) {
          const outputPath = `${outputScheme}${pageNumber}.png`;
          fs.writeFileSync(outputPath, pngPages[0].content);
          filesCreated.push(outputPath);
        }
      } catch (error) {
        // If page doesn't exist or fails, stop and report error
        if (showProgress) {
          progress.stop();
        }
        throw new Error(
          `Failed to convert page ${pageNumber}: ${error instanceof Error ? error.message : String(error)}`
        );
      }

      // Update progress after each page
      if (showProgress) {
        progress.update(i + 1);
      }
    }

    // Stop progress bar
    if (showProgress) {
      progress.stop();
    }

    return {
      success: true,
      filesCreated,
      totalPages: filesCreated.length,
    };
  } catch (error) {
    // Ensure progress bar is stopped on error
    if (progress.isActive()) {
      progress.stop();
    }

    return {
      success: false,
      filesCreated,
      totalPages: 0,
      error: error instanceof Error ? error : new Error(String(error)),
    };
  }
}
