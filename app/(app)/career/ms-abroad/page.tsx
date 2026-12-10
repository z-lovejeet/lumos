"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ReadinessRadar } from "@/components/career/ReadinessRadar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MSAbroadProfile, MSReadinessScore } from "@/types/career";

const INITIAL_PROFILE: MSAbroadProfile = {
  targetCountry: "USA",
  targetTerm: "Fall 2026",
  greScore: 310,
  toeflIeltsScore: 7.5,
  researchPapers: 0,
  workExperienceMonths: 0
};
const INITIAL_CGPA = 8.5;
const INITIAL_APP_PROGRESS = 20;

export default function MSAbroadPage() {
  const [profile, setProfile] = useState<MSAbroadProfile>(INITIAL_PROFILE);

  const [score, setScore] = useState<MSReadinessScore | null>(null);
  const [cgpa, setCgpa] = useState<number>(INITIAL_CGPA); // Ideally fetched from DB
  const [appProgress, setAppProgress] = useState<number>(INITIAL_APP_PROGRESS);
  const [loading, setLoading] = useState(false);

  const computeReadiness = async (
    targetCgpa: number,
    targetProfile: MSAbroadProfile,
    targetProgress: number
  ) => {
    setLoading(true);
    try {
      const { analyzeMSReadiness } = await import('@/lib/career/ms-readiness');
      setScore(analyzeMSReadiness(targetCgpa, targetProfile, targetProgress));
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { analyzeMSReadiness } = await import('@/lib/career/ms-readiness');
        if (!cancelled) {
          setScore(analyzeMSReadiness(INITIAL_CGPA, INITIAL_PROFILE, INITIAL_APP_PROGRESS));
        }
      } catch (e) {
        console.error(e);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSave = async () => {
    await computeReadiness(cgpa, profile, appProgress);
    // Here we would POST to /api/career/ms-abroad
  };

  return (
    <div className="grid gap-5 md:grid-cols-2">
      <Card className="clay-surface">
        <CardHeader>
          <CardTitle>Your Profile Details</CardTitle>
          <CardDescription>Update your scores to see readiness</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Target Country</Label>
              <Input
                value={profile.targetCountry}
                onChange={e => setProfile({...profile, targetCountry: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label>GRE Score</Label>
              <Input
                type="number"
                className="tabular-nums"
                value={profile.greScore || ''}
                onChange={e => setProfile({...profile, greScore: Number(e.target.value)})}
              />
            </div>
            <div className="space-y-2">
              <Label>IELTS/TOEFL</Label>
              <Input
                type="number" step="0.5"
                className="tabular-nums"
                value={profile.toeflIeltsScore || ''}
                onChange={e => setProfile({...profile, toeflIeltsScore: Number(e.target.value)})}
              />
            </div>
            <div className="space-y-2">
              <Label>Work Experience (Months)</Label>
              <Input
                type="number"
                className="tabular-nums"
                value={profile.workExperienceMonths || ''}
                onChange={e => setProfile({...profile, workExperienceMonths: Number(e.target.value)})}
              />
            </div>
            <div className="space-y-2">
              <Label>Research Papers</Label>
              <Input
                type="number"
                className="tabular-nums"
                value={profile.researchPapers || ''}
                onChange={e => setProfile({...profile, researchPapers: Number(e.target.value)})}
              />
            </div>
            <div className="space-y-2">
              <Label>Current CGPA</Label>
              <Input
                type="number" step="0.1"
                className="tabular-nums"
                value={cgpa}
                onChange={e => setCgpa(Number(e.target.value))}
              />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label>Application Progress (%)</Label>
              <Input
                type="number" step="5" max="100" min="0"
                className="tabular-nums"
                value={appProgress}
                onChange={e => setAppProgress(Number(e.target.value))}
              />
              <p className="text-xs text-muted-foreground">SOP, LORs, Resumes prepared</p>
            </div>
          </div>
          <Button onClick={handleSave} className="w-full" disabled={loading}>
            Calculate Readiness
          </Button>
        </CardContent>
      </Card>

      <div className="space-y-5">
        <Card className="clay-surface">
          <CardHeader>
            <CardTitle>Readiness Radar</CardTitle>
          </CardHeader>
          <CardContent>
            {score ? <ReadinessRadar score={score} /> : <div className="text-sm text-muted-foreground py-8 text-center">Loading...</div>}
          </CardContent>
        </Card>

        {score && score.missingFactors.length > 0 && (
          <Card className="clay-surface border-secondary-accent/35">
            <CardHeader>
              <CardTitle className="text-secondary-accent">Missing Profile Factors</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="list-disc pl-4 space-y-1 text-sm text-muted-foreground">
                {score.missingFactors.map(f => <li key={f}>{f} is missing or 0. Try to improve this area.</li>)}
              </ul>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
