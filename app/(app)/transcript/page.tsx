'use client';

import { useState } from 'react';
import { UploadSimple, FileText, CheckCircle, WarningCircle } from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { PageHeader } from '@/components/layout/PageHeader';
import { ParsedTranscript } from '@/lib/ai/transcript-parser';
import { ConfirmDialog } from '@/components/scanner/ConfirmDialog';
import { toast } from 'sonner';

export default function TranscriptPage() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [data, setData] = useState<ParsedTranscript | null>(null);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      
      if (selectedFile.type !== 'application/pdf') {
        setError('Only PDF files are supported for transcripts.');
        return;
      }
      if (selectedFile.size > 10 * 1024 * 1024) {
        setError('PDF file must be under 10MB.');
        return;
      }

      setFile(selectedFile);
      setError('');
      setData(null);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setError('Please select a PDF file first.');
      return;
    }
    
    setLoading(true);
    setError('');

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('/api/ai/parse', {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to parse transcript');
      }

      setData(result.data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = () => {
    setIsConfirmOpen(true);
  };

  const handleConfirmSave = async (semester: number) => {
    try {
      const res = await fetch('/api/ai/bulk-import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ semester, subjects: data?.subjects || [] })
      });
      
      const result = await res.json();
      if (!res.ok) throw new Error(result.error);

      toast.success(`Saved ${result.count} subjects to Semester ${semester}.`);
      setIsConfirmOpen(false);
      setData(null);
      setFile(null);
    } catch (err: any) {
      toast.error('Failed to save to database: ' + err.message);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <PageHeader
        title="Transcript Intelligence"
        description="Upload your university transcript PDF to automatically extract semesters, subjects, and grades."
      />

      <Card className="clay-surface">
        <CardHeader>
          <CardTitle>Upload Transcript</CardTitle>
          <CardDescription>Only PDF files are supported (max 10MB)</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-center w-full">
            <label htmlFor="dropzone-file" className="clay-well flex flex-col items-center justify-center w-full h-56 border-2 border-dashed border-border/80 rounded-2xl cursor-pointer hover:border-primary/40 transition-colors">
              <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center px-4">
                <UploadSimple className="w-8 h-8 mb-3 text-primary" weight="duotone" />
                <p className="mb-1.5 text-sm text-foreground">
                  <span className="font-semibold">Click to upload</span> or drag and drop
                </p>
                <p className="text-xs text-muted-foreground">PDF (MAX. 10MB)</p>
              </div>
              <input id="dropzone-file" type="file" className="hidden" accept=".pdf" onChange={handleFileChange} />
            </label>
          </div>
          {file && (
            <div className="clay-well inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs text-foreground tabular-nums">
              <FileText className="w-4 h-4 text-primary" />
              <span>{file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)</span>
            </div>
          )}
          {error && (
            <div className="clay-well flex items-center gap-2 p-3 rounded-xl text-sm text-destructive border border-destructive/25">
              <WarningCircle className="w-4 h-4 shrink-0" weight="fill" />
              <span>{error}</span>
            </div>
          )}
        </CardContent>
        <CardFooter>
          <Button onClick={handleUpload} disabled={!file || loading} className="w-full">
            {loading ? 'Parsing PDF with AI...' : 'Extract Academic Data'}
          </Button>
        </CardFooter>
      </Card>

      {data && (
        <Card className="clay-surface">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-primary" weight="fill" />
              Extracted Academic Data
            </CardTitle>
            <CardDescription>
              Verify the extracted information below before saving to your profile.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="clay-well grid grid-cols-2 gap-4 p-4 rounded-2xl tabular-nums">
              <div>
                <p className="text-xs text-muted-foreground">Semester</p>
                <p className="text-xl font-bold">{data.semester || 'Unknown'}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">SGPA</p>
                <p className="text-xl font-bold text-primary">{data.sgpa || 'N/A'}</p>
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-sm mb-2">Subjects & Grades</h3>
              <div className="clay-well rounded-2xl overflow-hidden">
                <table className="w-full text-sm text-left">
                  <thead className="border-b border-border/60 text-muted-foreground text-xs uppercase tracking-wider">
                    <tr>
                      <th className="px-4 py-2.5 font-semibold">Subject</th>
                      <th className="px-4 py-2.5 font-semibold">Credits</th>
                      <th className="px-4 py-2.5 font-semibold">Grade</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/50">
                    {data.subjects.length > 0 ? (
                      data.subjects.map((sub, i) => (
                        <tr key={i} className="hover:bg-card/60 transition-colors">
                          <td className="px-4 py-3 font-medium">{sub.name}</td>
                          <td className="px-4 py-3 tabular-nums">{sub.credits}</td>
                          <td className="px-4 py-3 font-bold text-primary">{sub.grade || '-'}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={3} className="px-4 py-8 text-center text-muted-foreground">
                          No subjects could be extracted.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </CardContent>
          <CardFooter>
            <Button onClick={handleSave} className="w-full" disabled={data.subjects.length === 0}>
              Confirm & Save to Profile
            </Button>
          </CardFooter>
        </Card>
      )}

      {isConfirmOpen && data && (
        <ConfirmDialog
          isOpen={isConfirmOpen}
          onClose={() => setIsConfirmOpen(false)}
          onConfirm={handleConfirmSave}
          subjectCount={data.subjects.length}
        />
      )}
    </div>
  );
}
