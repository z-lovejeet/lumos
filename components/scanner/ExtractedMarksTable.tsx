'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ParsedSubject } from '@/lib/ai/transcript-parser';
import { Plus, Trash } from '@phosphor-icons/react';

interface Props {
  initialSubjects: ParsedSubject[];
  onSave: (subjects: ParsedSubject[]) => void;
  onCancel: () => void;
}

export function ExtractedMarksTable({ initialSubjects, onSave, onCancel }: Props) {
  const [subjects, setSubjects] = useState<ParsedSubject[]>(initialSubjects);

  const handleUpdate = (index: number, field: keyof ParsedSubject, value: any) => {
    const updated = [...subjects];
    updated[index] = { ...updated[index], [field]: value };
    setSubjects(updated);
  };

  const handleDelete = (index: number) => {
    setSubjects(subjects.filter((_, i) => i !== index));
  };

  return (
    <div className="clay-surface space-y-4 rounded-3xl p-5">
      <div className="clay-well overflow-x-auto rounded-2xl">
        <table className="w-full text-sm text-left">
          <thead className="border-b border-border/60 text-muted-foreground text-xs uppercase tracking-wider">
            <tr>
              <th className="px-3 py-2.5 font-semibold">Subject Name</th>
              <th className="px-3 py-2.5 w-24 font-semibold">Credits</th>
              <th className="px-3 py-2.5 w-24 font-semibold">Grade</th>
              <th className="px-3 py-2.5 w-16 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/50">
            {subjects.map((sub, i) => (
              <tr key={i}>
                <td className="p-2.5">
                  <Input
                    value={sub.name}
                    onChange={(e) => handleUpdate(i, 'name', e.target.value)}
                    className="h-9"
                  />
                </td>
                <td className="p-2.5">
                  <Input
                    type="number"
                    value={sub.credits || ''}
                    onChange={(e) => handleUpdate(i, 'credits', parseInt(e.target.value))}
                    className="h-9 w-20 tabular-nums"
                  />
                </td>
                <td className="p-2.5">
                  <Input
                    value={sub.grade || ''}
                    onChange={(e) => handleUpdate(i, 'grade', e.target.value.toUpperCase())}
                    className="h-9 w-20 uppercase"
                  />
                </td>
                <td className="p-2.5 text-right">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(i)}
                    aria-label="Remove row"
                    className="text-destructive hover:bg-destructive/10 h-8 w-8"
                  >
                    <Trash className="h-4 w-4" />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 pt-1">
        <Button variant="outline" size="sm" onClick={() => setSubjects([...subjects, { name: '', credits: 3, grade: '' }])} className="gap-1.5">
          <Plus className="h-3.5 w-3.5" weight="bold" />
          Add Row
        </Button>
        <div className="flex gap-2 justify-end">
          <Button variant="ghost" onClick={onCancel}>Cancel</Button>
          <Button onClick={() => onSave(subjects)}>Confirm & Save</Button>
        </div>
      </div>
    </div>
  );
}
