import { NextResponse } from 'next/server';
import { parseTranscriptText } from '@/lib/ai/transcript-parser';

export async function POST(req: Request) {
  try {
    const contentType = req.headers.get('content-type') || '';
    
    // Handle OCR Text Parsing (JSON Payload)
    if (contentType.includes('application/json')) {
      const { text } = await req.json();
      if (!text || typeof text !== 'string') {
        return NextResponse.json({ error: 'Invalid text payload' }, { status: 400 });
      }
      const parsedData = await parseTranscriptText(text);
      return NextResponse.json({ success: true, data: parsedData });
    }

    // Handle PDF Parsing (FormData Payload)
    if (contentType.includes('multipart/form-data')) {
      const pdfModule = (await import('pdf-parse')) as unknown as {
        PDFParse?: new (options: { data: Uint8Array }) => {
          getText: () => Promise<{ text: string }>;
          destroy: () => Promise<void>;
        };
        default?: (buffer: Buffer) => Promise<{ text: string }>;
      };
      const formData = await req.formData();
      const file = formData.get('file') as File | null;

      if (!file) {
        return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
      }
      if (file.size > 10 * 1024 * 1024) {
        return NextResponse.json({ error: 'File exceeds 10MB limit' }, { status: 400 });
      }
      if (file.type !== 'application/pdf') {
        return NextResponse.json({ error: 'Invalid file type. Only PDF allowed.' }, { status: 400 });
      }

      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      
      let pdfText = '';
      try {
        if (pdfModule.PDFParse) {
          const parser = new pdfModule.PDFParse({ data: buffer });
          try {
            const pdfData = await parser.getText();
            pdfText = pdfData.text;
          } finally {
            await parser.destroy();
          }
        } else if (typeof pdfModule.default === 'function') {
          const pdfData = await pdfModule.default(buffer);
          pdfText = pdfData.text;
        } else {
          throw new Error('Unsupported pdf-parse module export');
        }
      } catch {
        return NextResponse.json({ error: 'Failed to extract text from PDF. Scanned images inside PDFs may not be supported.' }, { status: 400 });
      }
      
      if (!pdfText || pdfText.trim() === '') {
        return NextResponse.json({ error: 'No text found in PDF.' }, { status: 400 });
      }

      const parsedData = await parseTranscriptText(pdfText);
      return NextResponse.json({ success: true, data: parsedData });
    }

    return NextResponse.json({ error: 'Unsupported Content-Type. Must be application/json or multipart/form-data' }, { status: 400 });
  } catch (error: any) {
    console.error('Parse API Error:', error);
    return NextResponse.json({ error: error.message || 'Failed to parse data' }, { status: 500 });
  }
}
