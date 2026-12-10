import { createClient } from '@/lib/supabase/server';
import prisma from '@/lib/prisma';
import { redirect } from 'next/navigation';
import { ProfileClient } from './ProfileClient';
import { PageHeader } from '@/components/layout/PageHeader';

export default async function ProfilePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user || !user.email) {
    redirect('/login');
  }

  // Fetch full user record from database
  const dbUser = await prisma.user.findUnique({
    where: { email: user.email },
    include: {
      semesters: true,
      achievements: true,
    }
  });

  if (!dbUser) {
    redirect('/login');
  }

  // Calculate some stats
  const totalSemesters = dbUser.semesters.length;
  const totalCredits = dbUser.semesters.reduce((acc, sem) => acc + sem.totalCredits, 0);

  return (
    <div className="flex-1 space-y-6">
      <PageHeader
        title="My Profile"
        description="Manage your academic identity and account settings."
      />

      <ProfileClient
        user={dbUser}
        stats={{ totalSemesters, totalCredits }}
      />
    </div>
  );
}
