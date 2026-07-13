'use client';

import { useState } from 'react';
import type { RatingReview, ScoreSubmission, Skill, SkillPackageManifest } from '@/lib/types';
import { Nav } from '@/components/layout/Nav';
import { ActionBar } from './ActionBar';
import { TitleBlock } from './TitleBlock';
import { Panel } from './Panel';
import { SkillMd } from './SkillMd';
import { Keywords } from './Keywords';
import { VersionTimeline } from './VersionTimeline';
import { ForkTree } from './ForkTree';
import { Comments } from './Comments';
import { DimList } from './DimList';
import { InstallCard } from './InstallCard';
import { RelatedList } from './RelatedList';
import { RateModal } from './RateModal';
import { PackageTree } from './PackageTree';
import { FilePreview, UsageGuide } from './FilePreview';
import { SkillMetadataEditor } from '@/components/me/SkillMetadataEditor';
import { useRouter } from 'next/navigation';

export function SkillDetail({
  skill,
  related,
  allSkills,
  reviews,
  manifest,
  favorite,
  loggedIn,
  myScore,
  isOwner,
}: {
  skill: Skill;
  related: Skill[];
  allSkills: Skill[];
  reviews: RatingReview[];
  manifest: SkillPackageManifest;
  favorite: boolean;
  loggedIn: boolean;
  myScore: ScoreSubmission | null;
  isOwner: boolean;
}) {
  const [rateOpen, setRateOpen] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const router = useRouter();
  const openRate = () => setRateOpen(true);
  const closeRate = () => setRateOpen(false);

  const forkCount = allSkills.filter((s) => s.from === skill.n).length;

  return (
    <>
      <Nav variant="detail" />
      <ActionBar onRate={openRate} onEdit={() => setEditorOpen(true)} skillName={skill.n} favorite={favorite} loggedIn={loggedIn} isOwner={isOwner} />
      <TitleBlock skill={skill} />
      <div className="body">
        <div className="left">
          <Panel icon="📄" title={manifest.files.length > 1 ? '文件预览' : 'SKILL.md 内容'}>
            {manifest.files.length > 1 ? (
              <FilePreview skillName={skill.n} manifest={manifest} initialMd={skill.md ?? ''} />
            ) : (
              <SkillMd md={skill.md ?? ''} />
            )}
          </Panel>

          {manifest.files.length > 1 && (
            <Panel icon="🗂️" title={`技能包文件 (${manifest.files.length})`}>
              <PackageTree manifest={manifest} />
            </Panel>
          )}

          <Panel icon="🧭" title="使用 / 部署指南">
            <UsageGuide content={skill.usageGuide?.content} />
          </Panel>

          <Panel icon="🎯" title="触发关键词">
            <Keywords keywords={skill.keywords ?? []} />
          </Panel>

          <Panel icon="🕘" title="版本历史">
            <VersionTimeline versions={skill.versions ?? []} />
          </Panel>

          <Panel icon="⑂" title="Fork 链路">
            <ForkTree skill={skill} allSkills={allSkills} />
          </Panel>

          <Panel icon="💬" title={`评分与评论 (${skill.scCount})`}>
            <Comments reviews={reviews} />
          </Panel>
        </div>

        <div className="right">
          <DimList skill={skill} onRate={openRate} />
          <InstallCard skill={skill} />
          {skill.fork && skill.from && (
            <div className="r-card">
              <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 10 }}>⑂ 来源</div>
              <div className="upstream">
                派生自 <a>{skill.from}</a>
              </div>
              <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 6 }}>
                已被 fork {forkCount} 次
              </div>
            </div>
          )}
          <RelatedList related={related} />
        </div>
      </div>

      <RateModal skill={skill} open={rateOpen} onClose={closeRate} existing={myScore} />
      {editorOpen && <SkillMetadataEditor skill={skill} onClose={() => setEditorOpen(false)} onSaved={() => { setEditorOpen(false); router.refresh(); }} />}
    </>
  );
}
