"use client";

import { useState, useEffect } from "react";
import { ChecklistTracker, ChecklistItem } from "@/components/career/ChecklistTracker";
import { UniversityFitCard } from "@/components/career/UniversityFitCard";
import { CurriculumMapResult } from "@/lib/career/curriculum-mapper";
import tumReqs from "@/data/tum-requirements.json";

export default function TUMPlannerPage() {
  const [items, setItems] = useState<ChecklistItem[]>([
    { id: '1', label: 'Maintain CGPA > 8.0', description: 'TUM converts this using the Bavarian formula. Target 1.5-2.0 in German scale.', isComplete: true },
    { id: '2', label: 'Clear APS Certificate', description: 'Mandatory for Indian students. Apply 6 months in advance.', isComplete: false },
    { id: '3', label: 'Get VPD from uni-assist', description: 'Convert Indian grades to German equivalent.', isComplete: false },
    { id: '4', label: 'Draft Motivation Letter', description: 'Must be highly specific to the TUM program.', isComplete: false },
    { id: '5', label: 'IELTS / TOEFL', description: 'Min 6.5 IELTS or 88 TOEFL.', isComplete: true },
  ]);

  const [mapping, setMapping] = useState<CurriculumMapResult[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const res = await fetch('/api/subjects');
        if (res.ok) {
          const data = await res.json();
          const subjects = Array.isArray(data) ? data : data.subjects || [];

          const formatted = subjects.map((s: any) => ({
            name: s.name,
            category: s.category || s.name,
            credits: s.credits || 4
          }));

          const { mapCurriculum } = await import('@/lib/career/curriculum-mapper');
          setMapping(mapCurriculum(formatted, tumReqs.requirements));
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const toggleItem = (id: string, isComplete: boolean) => {
    setItems(items.map(item => item.id === id ? { ...item, isComplete } : item));
  };

  return (
    <div className="grid gap-5 md:grid-cols-2">
      <ChecklistTracker
        title="TUM Application Checklist"
        description="Track your application progress"
        items={items}
        onToggle={toggleItem}
      />

      <div className="space-y-4">
        {loading ? (
          <div className="text-sm text-muted-foreground py-6 text-center">Analyzing Curriculum...</div>
        ) : (
          <UniversityFitCard
            universityName="Technical University of Munich"
            programName="MSc Informatics"
            mappingResults={mapping}
          />
        )}

        <div className="clay-well p-4 text-sm text-foreground rounded-2xl border border-primary/20">
          <p className="font-semibold text-primary mb-1">Tip for TUM:</p>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Curricular analysis is strict. Ensure you match required credit buckets cleanly across foundational modules.
          </p>
        </div>
      </div>
    </div>
  );
}
