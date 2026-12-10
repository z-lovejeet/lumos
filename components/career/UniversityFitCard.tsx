import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, XCircle } from "@phosphor-icons/react/ssr";
import { CurriculumMapResult } from "@/lib/career/curriculum-mapper";

interface UniversityFitCardProps {
  universityName: string;
  programName: string;
  mappingResults: CurriculumMapResult[];
}

export function UniversityFitCard({ universityName, programName, mappingResults }: UniversityFitCardProps) {
  const metCount = mappingResults.filter(r => r.isMet).length;
  const totalCount = mappingResults.length;
  const isFullyMet = metCount === totalCount;

  return (
    <Card className="clay-surface">
      <CardHeader>
        <div className="flex justify-between items-start gap-2">
          <div>
            <CardTitle>{universityName}</CardTitle>
            <CardDescription>{programName}</CardDescription>
          </div>
          <Badge variant={isFullyMet ? "default" : "secondary"} className="tabular-nums shrink-0">
            {metCount}/{totalCount} Requirements Met
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {mappingResults.map((req, index) => (
            <div key={index} className="clay-well flex flex-col gap-1.5 p-3.5 rounded-2xl">
              <div className="flex items-center justify-between gap-2">
                <div className="font-semibold text-sm flex items-center gap-2">
                  {req.isMet ? (
                    <CheckCircle className="h-4 w-4 text-primary shrink-0" weight="fill" />
                  ) : (
                    <XCircle className="h-4 w-4 text-destructive shrink-0" weight="fill" />
                  )}
                  {req.category}
                </div>
                <div className="text-xs text-muted-foreground tabular-nums shrink-0">
                  {req.completedCredits} / {req.requiredCredits} Credits
                </div>
              </div>

              {req.matchedSubjects.length > 0 ? (
                <div className="text-xs text-muted-foreground">
                  Matches: {req.matchedSubjects.join(', ')}
                </div>
              ) : (
                <div className="text-xs text-destructive">
                  No matching subjects found in your curriculum.
                </div>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
