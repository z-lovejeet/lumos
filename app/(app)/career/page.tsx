import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import Link from "next/link";
import { ArrowRight, Briefcase, Globe, GraduationCap, Code } from "@phosphor-icons/react/ssr";
import { StaggerContainer } from "@/components/motion/StaggerContainer";
import { AnimatedCard } from "@/components/motion/AnimatedCard";
import { cn } from "@/lib/utils";

export default function CareerDashboard() {
  const options = [
    {
      title: "MS Abroad Readiness",
      description: "Analyze your profile, CGPA, and test scores for top universities.",
      icon: <Globe className="w-6 h-6 text-primary" weight="duotone" />,
      href: "/career/ms-abroad"
    },
    {
      title: "TUM Specific Planner",
      description: "Checklist and curriculum mapping specifically for Technical University of Munich.",
      icon: <GraduationCap className="w-6 h-6 text-secondary-accent" weight="duotone" />,
      href: "/career/tum"
    },
    {
      title: "Internship Tracker",
      description: "Manage your applications, interviews, and offers in one place.",
      icon: <Briefcase className="w-6 h-6 text-primary" weight="duotone" />,
      href: "/career/internships"
    },
    {
      title: "Project Recommender",
      description: "Discover projects tailored to your completed subjects and skills.",
      icon: <Code className="w-6 h-6 text-secondary-accent" weight="duotone" />,
      href: "/career/projects"
    }
  ];

  return (
    <div className="space-y-6">
      <StaggerContainer className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
        {options.map(option => (
          <AnimatedCard key={option.title} className="h-full">
            <Card className="clay-surface-interactive flex flex-col h-full">
              <CardHeader>
                <div className="clay-well p-3 rounded-2xl w-max mb-3">
                  {option.icon}
                </div>
                <CardTitle className="text-lg">{option.title}</CardTitle>
                <CardDescription className="text-sm">{option.description}</CardDescription>
              </CardHeader>
              <CardContent className="mt-auto pt-4">
                <Link
                  href={option.href}
                  className={cn(buttonVariants({ variant: "outline" }), "w-full gap-2")}
                >
                  Open <ArrowRight className="w-4 h-4" />
                </Link>
              </CardContent>
            </Card>
          </AnimatedCard>
        ))}
      </StaggerContainer>
    </div>
  );
}
