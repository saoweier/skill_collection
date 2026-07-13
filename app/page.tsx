import { CatalogPage } from '@/components/catalog/CatalogPage';
import {
  getAllSkills,
  getCategories,
  getHotTags,
  getTopHot,
} from '@/lib/data/skills';

export const dynamic = 'force-dynamic';

function formatK(n: number): string {
  return n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n);
}

export default function Home() {
  const skills = getAllSkills();
  const categories = getCategories();
  const hotTags = getHotTags();
  const hot = getTopHot(3);
  const creators = new Set(skills.map((s) => s.author)).size;
  const totalRatings = skills.reduce((acc, s) => acc + s.scCount, 0);

  return (
    <CatalogPage
      skills={skills}
      categories={categories}
      hotTags={hotTags}
      hot={hot}
      stats={{
        count: skills.length,
        creators,
        ratings: formatK(totalRatings),
      }}
    />
  );
}
