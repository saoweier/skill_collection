import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth/get-current-user';
import { getUserFavorites, getUserReviews, getUserSkills } from '@/lib/data/skills';
import { UserLibrary } from '@/components/me/UserLibrary';

export const dynamic = 'force-dynamic';

export default async function MePage() {
  const user = await getCurrentUser();
  if (!user) redirect('/login?next=/me');
  return (
    <UserLibrary
      user={user}
      uploads={getUserSkills(user.id)}
      favorites={getUserFavorites(user.id)}
      reviews={getUserReviews(user.id)}
    />
  );
}
