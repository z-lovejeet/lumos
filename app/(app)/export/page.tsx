'use client';

import { useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/layout/PageHeader';
import { FilePdf, FileXls, FileCsv, CircleNotch } from '@phosphor-icons/react';
import { toast } from 'sonner';

export default function ExportPage() {
  const [loading, setLoading] = useState<string | null>(null);

  const handleExport = async (format: 'pdf' | 'excel' | 'csv') => {
    try {
      setLoading(format);

      const response = await fetch(`/api/export/${format}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ selectedSemesters: 'all' })
      });

      if (!response.ok) throw new Error('Export failed');

      // Create blob and download
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `lumos-report.${format === 'excel' ? 'xlsx' : format}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast.success(`Downloaded ${format.toUpperCase()} export`);
    } catch (error) {
      console.error(error);
      toast.error('Failed to generate export. Please try again.');
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <PageHeader
        title="Export Center"
        description="Download your academic records, grades, and analytics in your preferred format."
      />

      <div className="grid gap-5 md:grid-cols-3">
        {/* PDF Export */}
        <Card className="clay-surface-interactive flex flex-col justify-between">
          <CardHeader>
            <div className="clay-well h-12 w-12 rounded-2xl text-secondary-accent flex items-center justify-center mb-3">
              <FilePdf className="h-6 w-6" weight="duotone" />
            </div>
            <CardTitle>PDF Report</CardTitle>
            <CardDescription>
              Academic summary report including SGPA, CGPA, and subject-wise grades.
            </CardDescription>
          </CardHeader>
          <CardFooter>
            <Button
              className="w-full gap-2"
              variant="outline"
              onClick={() => handleExport('pdf')}
              disabled={loading !== null}
            >
              {loading === 'pdf' ? <CircleNotch className="h-4 w-4 animate-spin" /> : null}
              Download PDF
            </Button>
          </CardFooter>
        </Card>

        {/* Excel Export */}
        <Card className="clay-surface-interactive flex flex-col justify-between">
          <CardHeader>
            <div className="clay-well h-12 w-12 rounded-2xl text-primary flex items-center justify-center mb-3">
              <FileXls className="h-6 w-6" weight="duotone" />
            </div>
            <CardTitle>Excel Spreadsheet</CardTitle>
            <CardDescription>
              Complete dataset in XLSX format, suited for custom charting and analysis.
            </CardDescription>
          </CardHeader>
          <CardFooter>
            <Button
              className="w-full gap-2"
              variant="outline"
              onClick={() => handleExport('excel')}
              disabled={loading !== null}
            >
              {loading === 'excel' ? <CircleNotch className="h-4 w-4 animate-spin" /> : null}
              Download Excel
            </Button>
          </CardFooter>
        </Card>

        {/* CSV Export */}
        <Card className="clay-surface-interactive flex flex-col justify-between">
          <CardHeader>
            <div className="clay-well h-12 w-12 rounded-2xl text-primary flex items-center justify-center mb-3">
              <FileCsv className="h-6 w-6" weight="duotone" />
            </div>
            <CardTitle>CSV Data</CardTitle>
            <CardDescription>
              Lightweight, comma-separated values for importing into other tools.
            </CardDescription>
          </CardHeader>
          <CardFooter>
            <Button
              className="w-full gap-2"
              variant="outline"
              onClick={() => handleExport('csv')}
              disabled={loading !== null}
            >
              {loading === 'csv' ? <CircleNotch className="h-4 w-4 animate-spin" /> : null}
              Download CSV
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
