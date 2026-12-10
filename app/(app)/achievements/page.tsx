'use client';

import { useEffect, useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { PageHeader } from '@/components/layout/PageHeader';
import { Trophy, Medal, Star, GraduationCap, Target, LockKey, Flame, Sparkle } from '@phosphor-icons/react';

interface AchievementDef {
  key: string;
  title: string;
  description: string;
}

interface Achievement {
  id: string;
  achievementKey: string;
  earnedAt: string;
}

export default function AchievementsPage() {
  const [definitions, setDefinitions] = useState<AchievementDef[]>([]);
  const [earned, setEarned] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchAchievements() {
      try {
        const res = await fetch('/api/achievements');
        if (!res.ok) throw new Error('Failed to fetch');

        const data = await res.json();
        setDefinitions(data.definitions);
        setEarned(data.earned);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }

    fetchAchievements();
  }, []);

  const getIcon = (key: string, isEarned: boolean) => {
    if (!isEarned) return <LockKey className="h-6 w-6 text-muted-foreground" weight="duotone" />;

    switch (key) {
      case 'first-subject': return <Target className="h-6 w-6 text-primary" weight="duotone" />;
      case 'high-achiever': return <Trophy className="h-6 w-6 text-secondary-accent" weight="duotone" />;
      case 'perfect-attendance': return <Star className="h-6 w-6 text-primary" weight="fill" />;
      case 'planner': return <GraduationCap className="h-6 w-6 text-primary" weight="duotone" />;
      case 'perfect-semester': return <Medal className="h-6 w-6 text-secondary-accent" weight="duotone" />;
      case '7-day-streak': return <Flame className="h-6 w-6 text-secondary-accent" weight="fill" />;
      default: return <Sparkle className="h-6 w-6 text-primary" weight="fill" />;
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-sm text-muted-foreground animate-pulse">Loading achievements...</div>;
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <PageHeader
        title="Achievements"
        description="Track your academic milestones, badges, and progress."
      />

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {definitions.map((def) => {
          const earnedRecord = earned.find(e => e.achievementKey === def.key);
          const isEarned = !!earnedRecord;

          return (
            <Card key={def.key} className={`clay-surface transition-all ${isEarned ? 'border-primary/35' : 'opacity-75'}`}>
              <CardHeader className="flex flex-row items-center gap-4 space-y-0">
                <div className={`clay-well p-3 rounded-2xl ${isEarned ? 'border border-primary/20' : ''}`}>
                  {getIcon(def.key, isEarned)}
                </div>
                <div>
                  <CardTitle className="text-base">{def.title}</CardTitle>
                  {isEarned && (
                    <span className="text-xs text-muted-foreground">
                      Earned {new Date(earnedRecord.earnedAt).toLocaleDateString()}
                    </span>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-sm">
                  {def.description}
                </CardDescription>
                {!isEarned ? (
                  <Badge variant="secondary" className="mt-4">
                    Locked
                  </Badge>
                ) : (
                  <Badge variant="outline" className="mt-4 bg-primary/10 text-primary border-primary/25 font-semibold">
                    Unlocked
                  </Badge>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}