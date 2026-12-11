declare module 'pdf-parse' {
  export interface PdfTextItem {
    str?: string;
    transform?: number[];
    width?: number;
  }

  interface PdfOptions {
    pagerender?: (pageData: {
      getTextContent(): Promise<{ items: PdfTextItem[] }>;
    }) => Promise<string>;
  }

  interface PdfData {
    numpages: number;
    numrender: number;
    info: Record<string, unknown>;
    metadata: unknown;
    version: string;
    text: string;
  }

  function pdfParse(buffer: Buffer, options?: PdfOptions): Promise<PdfData>;

  export default pdfParse;
}
