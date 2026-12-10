import { Slider } from '@/components/ui/slider';
import { GradeRange } from '@/lib/calculations/sgpa';

interface GradeSliderProps {
  subjectName: string;
  subjectCode: string;
  currentPercentage: number;
  gradeScale: GradeRange[];
  onChange: (percentage: number) => void;
}

export function GradeSlider({ subjectName, subjectCode, currentPercentage, gradeScale, onChange }: GradeSliderProps) {
  // Sort grades from lowest to highest percentage
  const sortedScale = [...gradeScale].sort((a, b) => a.minPercentage - b.minPercentage);

  // Find current grade based on percentage
  const currentGrade = sortedScale.find((g, i) =>
    currentPercentage >= g.minPercentage &&
    (i === sortedScale.length - 1 || currentPercentage < sortedScale[i + 1].minPercentage)
  ) || sortedScale[0];

  return (
    <div className="clay-surface space-y-4 p-5 rounded-3xl">
      <div className="flex justify-between items-center gap-3">
        <div className="min-w-0">
          <h4 className="font-mono font-bold text-sm text-foreground">{subjectCode}</h4>
          <p className="text-xs text-muted-foreground line-clamp-1">{subjectName}</p>
        </div>
        <div className="text-right shrink-0">
          <div className="text-2xl font-bold text-primary">{currentGrade?.grade || 'N/A'}</div>
          <div className="text-xs text-muted-foreground tabular-nums">{currentPercentage.toFixed(1)}%</div>
        </div>
      </div>

      <Slider
        value={[currentPercentage]}
        min={0}
        max={100}
        step={1}
        onValueChange={(vals) => {
          const v = Array.isArray(vals) ? vals[0] : (vals as unknown as number);
          onChange(v);
        }}
      />

      <div className="flex justify-between text-xs text-muted-foreground tabular-nums">
        <span>0%</span>
        <span>100%</span>
      </div>
    </div>
  );
}
