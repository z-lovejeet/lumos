import { predictGrade, calculateRequiredMarks } from '@/lib/predictions/grade-predictor';
import { GradeRange } from '@/lib/calculations/sgpa';
import { CalculationComponent } from '@/lib/calculations/percentage';
import { Progress } from '@/components/ui/progress';
import { FeasibilityBadge } from '@/components/simulator/FeasibilityBadge';

export function PredictionTab({ subject, gradeScale }: { subject: any, gradeScale: any[] }) {
  if (!subject.markingScheme) {
    return (
      <div className="clay-well p-8 text-center text-sm text-muted-foreground rounded-2xl">
        No marking scheme attached to this subject. Add a marking scheme to see predictions.
      </div>
    );
  }

  // Parse grade scale
  const scaleRanges: GradeRange[] = gradeScale.map((g: any) => ({
    grade: g.grade,
    minPercentage: g.minPercent,
    maxPercentage: 100,
    gpaValue: g.point
  }));
  scaleRanges.sort((a, b) => b.minPercentage - a.minPercentage);
  for (let i = 1; i < scaleRanges.length; i++) {
    scaleRanges[i].maxPercentage = scaleRanges[i - 1].minPercentage - 0.01;
  }
  scaleRanges[0].maxPercentage = 100;

  const components = subject.markingScheme.components as CalculationComponent[];
  const prediction = predictGrade(subject.marks || [], components, scaleRanges);

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-bold mb-1">Grade Prediction</h3>
        <p className="text-sm text-muted-foreground">
          Based on your current performance and remaining assessments.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="clay-surface space-y-4 rounded-3xl p-6">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-muted-foreground">Predicted Grade</span>
            <span className="text-4xl font-bold text-primary">{prediction.predictedGrade}</span>
          </div>
          <div>
            <div className="flex justify-between text-xs mb-1.5">
              <span className="text-muted-foreground">Predicted Percentage</span>
              <span className="font-bold tabular-nums">{prediction.predictedPercentage.toFixed(1)}%</span>
            </div>
            <Progress value={prediction.predictedPercentage} className="h-2 rounded-full" />
          </div>
        </div>

        <div className="clay-surface space-y-4 rounded-3xl p-6">
          <div>
            <div className="flex justify-between text-xs mb-1.5">
              <span className="text-muted-foreground">Best Possible Grade</span>
              <span className="font-semibold text-primary tabular-nums">
                {prediction.bestPossibleGrade} ({prediction.bestPossiblePercentage.toFixed(0)}%)
              </span>
            </div>
            <Progress value={prediction.bestPossiblePercentage} className="h-2 rounded-full" />
          </div>

          <div className="pt-4 border-t border-border/50">
            <div className="flex justify-between text-xs mb-1.5">
              <span className="text-muted-foreground">Worst Possible Grade</span>
              <span className="font-semibold text-destructive tabular-nums">
                {prediction.worstPossibleGrade} ({prediction.worstPossiblePercentage.toFixed(0)}%)
              </span>
            </div>
            <Progress value={prediction.worstPossiblePercentage} className="h-2 rounded-full bg-destructive/15 [&>div]:bg-destructive" />
          </div>
        </div>
      </div>

      {prediction.isFeasible && (
        <div className="space-y-3">
          <div>
            <h3 className="text-lg font-bold">Required Marks for Target Grades</h3>
            <p className="text-muted-foreground text-xs mt-0.5">
              See what you need to score in your remaining assessments to achieve a specific grade.
            </p>
          </div>
          <div className="clay-well overflow-x-auto rounded-2xl">
            <table className="w-full text-sm text-left">
              <thead className="border-b border-border/60 text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-semibold">Target Grade</th>
                  <th className="px-4 py-3 font-semibold">Required Weight</th>
                  <th className="px-4 py-3 font-semibold">Feasibility</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {scaleRanges.map((g) => {
                  const req = calculateRequiredMarks(g.minPercentage, subject.marks || [], components);

                  // Skip grades that are lower than the worst possible grade, as they are guaranteed
                  if (g.minPercentage < prediction.worstPossiblePercentage && g.grade !== prediction.worstPossibleGrade) return null;

                  return (
                    <tr key={g.grade} className="hover:bg-card/60 transition-colors">
                      <td className="px-4 py-3 font-bold">{g.grade}</td>
                      <td className="px-4 py-3 tabular-nums">
                        {req.marksNeededInRemaining <= 0 ? (
                          <span className="text-primary font-semibold">Already Achieved</span>
                        ) : (
                          <span>
                            Need <strong className="text-primary">{req.marksNeededInRemaining.toFixed(1)}</strong> / {req.totalRemainingWeight.toFixed(1)} weight in remaining assessments
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {req.marksNeededInRemaining > 0 && (
                          <FeasibilityBadge isFeasible={req.isFeasible} requiredScoreFraction={req.requiredScoreFraction} />
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
