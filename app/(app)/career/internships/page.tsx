"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { InternshipApplication } from "@/types/career";

export default function InternshipsPage() {
  const [apps, setApps] = useState<InternshipApplication[]>([
    { id: '1', companyName: 'Google', role: 'SWE Intern', status: 'interviewing', appliedDate: '2026-01-15' },
    { id: '2', companyName: 'Microsoft', role: 'SDE Intern', status: 'applied', appliedDate: '2026-02-10' },
    { id: '3', companyName: 'Startup Inc', role: 'Frontend Intern', status: 'offered', appliedDate: '2026-03-01' },
    { id: '4', companyName: 'Stripe', role: 'Backend Intern', status: 'rejected', appliedDate: '2026-01-20' },
  ]);

  const [newCompany, setNewCompany] = useState('');
  const [newRole, setNewRole] = useState('');

  const handleAdd = () => {
    if (!newCompany || !newRole) return;
    setApps([
      ...apps,
      {
        id: Date.now().toString(),
        companyName: newCompany,
        role: newRole,
        status: 'applied',
        appliedDate: new Date().toISOString().split('T')[0]
      }
    ]);
    setNewCompany('');
    setNewRole('');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'offered': return 'bg-primary/15 text-primary border-primary/25';
      case 'interviewing': return 'bg-secondary-accent/15 text-secondary-accent border-secondary-accent/25';
      case 'applied': return 'bg-muted text-foreground border-border';
      case 'rejected': return 'bg-destructive/15 text-destructive border-destructive/25';
      default: return 'bg-muted text-muted-foreground border-border';
    }
  };

  const successRate = apps.length > 0
    ? Math.round((apps.filter(a => a.status === 'interviewing' || a.status === 'offered').length / apps.length) * 100)
    : 0;

  return (
    <div className="space-y-5">
      <Card className="clay-surface">
        <CardHeader>
          <CardTitle>Add Application</CardTitle>
          <CardDescription>Track new internship applications</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
            <div className="flex-1">
              <Input placeholder="Company Name" value={newCompany} onChange={e => setNewCompany(e.target.value)} />
            </div>
            <div className="flex-1">
              <Input placeholder="Role" value={newRole} onChange={e => setNewRole(e.target.value)} />
            </div>
            <Button onClick={handleAdd}>Add Tracker</Button>
          </div>
        </CardContent>
      </Card>

      <Card className="clay-surface">
        <CardHeader>
          <CardTitle>Your Applications</CardTitle>
          {apps.length > 0 && (
            <div className="mt-3 space-y-2">
              <div className="flex justify-between text-xs text-muted-foreground tabular-nums">
                <span>Application Success Rate (Interviewing / Offered)</span>
                <span className="font-semibold text-foreground">{successRate}%</span>
              </div>
              <Progress value={successRate} className="h-2 rounded-full" />
            </div>
          )}
        </CardHeader>
        <CardContent>
          <div className="clay-well rounded-2xl overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Company</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Date Applied</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {apps.map((app) => (
                  <TableRow key={app.id}>
                    <TableCell className="font-semibold">{app.companyName}</TableCell>
                    <TableCell>{app.role}</TableCell>
                    <TableCell className="tabular-nums">{app.appliedDate || 'N/A'}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={`font-semibold ${getStatusColor(app.status)}`}>
                        {app.status.toUpperCase()}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
                {apps.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
                      No applications tracked yet. Add one above!
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
