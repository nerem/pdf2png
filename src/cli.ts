#!/usr/bin/env node

import { Command } from 'commander';
import * as fs from 'fs';
import * as path from 'path';
import { convertPdfToPng } from './converter';
import { parsePageRange } from './utils/page-parser';
import { ConversionOptions } from './types';

const program = new Command();

program
  .name('pdf2png')
  .description('Convert PDF files to PNG images with customizable DPI and page selection')
  .version('1.0.0')
  .argument('<input-pdf>', 'Input PDF file path')
  .argument('<output-scheme>', 'Output filename scheme (e.g., "output" creates output1.png, output2.png, ...)')
  .option('--dpi <number>', 'DPI resolution for output images', '150')
  .option('--pages <range>', 'Page range to convert (e.g., "1-5,7,10-12")')
  .option('--no-progress', 'Disable progress bar output')
  .action(async (inputPdf: string, outputScheme: string, options: any) => {
    try {
      // Validate input file
      const inputPath = path.resolve(inputPdf);
      if (!fs.existsSync(inputPath)) {
        console.error(`Error: Input file not found: ${inputPdf}`);
        process.exit(1);
      }

      // Parse DPI
      const dpi = parseInt(options.dpi, 10);
      if (isNaN(dpi) || dpi <= 0) {
        console.error(`Error: Invalid DPI value: ${options.dpi}. Must be a positive number`);
        process.exit(1);
      }

      if (dpi > 600) {
        console.warn(`Warning: High DPI (${dpi}) may consume significant memory for large PDFs`);
      }

      // Parse page range if provided
      let pages: number[] | undefined;
      if (options.pages) {
        try {
          pages = parsePageRange(options.pages);
        } catch (error) {
          console.error(
            `Error: Invalid page range: ${error instanceof Error ? error.message : String(error)}`
          );
          process.exit(1);
        }
      }

      // Prepare conversion options
      const conversionOptions: ConversionOptions = {
        inputPdf: inputPath,
        outputScheme,
        dpi,
        pages,
        showProgress: options.progress,
      };

      // Perform conversion
      const result = await convertPdfToPng(conversionOptions);

      if (!result.success) {
        console.error(`\nConversion failed: ${result.error?.message || 'Unknown error'}`);
        process.exit(2);
      }

      // Success message
      console.log(`\nSuccessfully converted ${result.totalPages} page(s)`);
      console.log(`Created files: ${result.filesCreated.join(', ')}`);
      process.exit(0);
    } catch (error) {
      console.error(`\nUnexpected error: ${error instanceof Error ? error.message : String(error)}`);
      process.exit(3);
    }
  });

// Parse command line arguments
program.parse(process.argv);
