import { notFound } from 'next/navigation';
import {
  getAllSkills,
  getRatingReviews,
  getRelated,
  getSkillByName,
  getSkillPackageManifest,
  getUserScore,
  isSkillFavorite,
} from '@/lib/data/skills';
import { SkillDetail } from '@/components/detail/SkillDetail';
import { getCurrentUser } from '@/lib/auth/get-current-user';

export const dynamic = 'force-dynamic';

export default async function SkillPage({ params }: { params: { name: string } }) {
  const skill = getSkillByName(params.name);
  if (!skill) notFound();

  const related = getRelated(skill.n, 3);
  const allSkills = getAllSkills();
  const reviews = getRatingReviews(skill.n);
  const manifest = getSkillPackageManifest(skill.n)!;
  const user = await getCurrentUser();
  const favorite = Boolean(user && skill.id && isSkillFavorite(user.id, skill.id));
  const myScore = user ? getUserScore(user.id, skill.n) ?? null : null;

  return <SkillDetail skill={skill} related={related} allSkills={allSkills} reviews={reviews} manifest={manifest} favorite={favorite} loggedIn={Boolean(user)} myScore={myScore} isOwner={Boolean(user && skill.authorId === user.id)} />;
}
