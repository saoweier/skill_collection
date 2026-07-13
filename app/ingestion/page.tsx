import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth/get-current-user';
import { isAdminUser } from '@/lib/auth/admin';
import { getIngestionCandidates, getIngestionRuns } from '@/lib/data/skills';
import { getIngestionSchedulerStatus } from '@/lib/ingestion';
import { IngestionConsole } from '@/components/ingestion/IngestionConsole';

export const dynamic = 'force-dynamic';

export default async function IngestionPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/login?next=/ingestion');
  const isAdmin = isAdminUser(user);
  return (
    <IngestionConsole
      initialCandidates={getIngestionCandidates()}
      initialRuns={getIngestionRuns()}
      schedulerStatus={getIngestionSchedulerStatus()}
      isAdmin={isAdmin}
    />
  );
}
