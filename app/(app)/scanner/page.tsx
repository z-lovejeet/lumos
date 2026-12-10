'use client';

import { useState } from 'react';
import { OCRUploader } from '@/components/scanner/OCRUploader';
import { ExtractedMarksTable } from '@/components/scanner/ExtractedMarksTable';
import { ConfirmDialog } from '@/components/scanner/ConfirmDialog';
import { ParsedSubject } from '@/lib/ai/transcript-parser';
import { PageHeader } from '@/components/layout/PageHeader';
import { WarningCircle, CircleNotch } from '@phosphor-icons/react';
import { toast } from 'sonner';

export default function ScannerPage() {
  const [scannedData, setScannedData] = useState<ParsedSubject[] | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');
  
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [finalData, setFinalData] = useState<ParsedSubject[] | null>(null);

  const handleScanComplete = async (rawText: string) => {
    setIsProcessing(true);
    setError('');
    
    try {
      const response = await fetch('/api/ai/parse', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text: rawText }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to process OCR text');
      }

      const parsed = result.data;
      if (parsed.subjects.length === 0) {
        setError('No subjects or marks could be detected from the image. Please try a clearer photo.');
        setScannedData([]);
      } else {
        setScannedData(parsed.subjects);
      }
    } catch (err: any) {
      setError('Failed to extract structured data from OCR text.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSave = (finalSubjects: ParsedSubject[]) => {
    setFinalData(finalSubjects);
    setIsConfirmOpen(true);
  };

  const handleConfirmSave = async (semester: number) => {
    try {
      const res = await fetch('/api/ai/bulk-import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ semester, subjects: finalData })
      });
      
      const result = await res.json();
      if (!res.ok) throw new Error(result.error);

      toast.success(`Saved ${result.count} subjects to Semester ${semester}.`);
      setIsConfirmOpen(false);
      setScannedData(null);
      setFinalData(null);
    } catch (err: any) {
      toast.error('Failed to save to database: ' + err.message);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <PageHeader
        title="Marksheet Scanner"
        description="Instantly digitize your academic marks. Upload or capture a photo of your marksheet to extract grades with in-browser OCR."
      />

      {!scannedData && !isProcessing && (
        <OCRUploader onScanComplete={handleScanComplete} />
      )}

      {isProcessing && (
        <div className="clay-surface rounded-3xl flex flex-col items-center justify-center py-12 space-y-4">
          <CircleNotch className="w-8 h-8 animate-spin text-primary" />
          <p className="text-sm font-medium text-muted-foreground">Structuring data with AI parser...</p>
        </div>
      )}

      {error && !isProcessing && (
        <div className="clay-well flex items-start gap-2.5 p-4 text-destructive rounded-2xl border border-destructive/25 text-sm">
          <WarningCircle className="w-5 h-5 mt-0.5 shrink-0" weight="fill" />
          <p>{error}</p>
        </div>
      )}

      {scannedData && !isProcessing && (
        <div className="space-y-4">
          <div>
            <h2 className="text-xl font-bold">Verify Extracted Data</h2>
            <p className="text-sm text-muted-foreground">
              Review the grades we detected and edit any rows before saving.
            </p>
          </div>
          <ExtractedMarksTable
            initialSubjects={scannedData}
            onSave={handleSave}
            onCancel={() => setScannedData(null)}
          />
        </div>
      )}

      {isConfirmOpen && finalData && (
        <ConfirmDialog
          isOpen={isConfirmOpen}
          onClose={() => setIsConfirmOpen(false)}
          onConfirm={handleConfirmSave}
          subjectCount={finalData.length}
        />
      )}
    </div>
  );
}
