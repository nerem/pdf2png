export interface ConversionOptions {
  inputPdf: string;
  outputScheme: string;
  dpi?: number;
  pages?: number[];
  showProgress?: boolean;
}

export interface ConversionResult {
  success: boolean;
  filesCreated: string[];
  totalPages: number;
  error?: Error;
}
