import { redirect } from 'next/navigation';
import type { Category } from '@/lib/types';
import { getCurrentUser } from '@/lib/auth/get-current-user';
import { CATEGORY_META } from '@/lib/data/format';
import { Nav } from '@/components/layout/Nav';
import { SubmitForm } from '@/components/submit/SubmitForm';

export const dynamic = 'force-dynamic';

export default async function SubmitPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/login?next=/submit');

  const categories = CATEGORY_META.map((c) => c.name).filter(
    (n): n is Category => n !== '全部',
  );

  return (
    <>
      <Nav variant="detail" />
      <div className="submit-wrap">
        <SubmitForm categories={categories} />
      </div>
    </>
  );
}
