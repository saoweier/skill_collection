interface HeroStats {
  count: number;
  creators: number;
  ratings: string;
}

export function Hero({ stats }: { stats: HeroStats }) {
  return (
    <section className="hero">
      <div className="hero-inner">
        <div className="hero-text">
          <h1>
            把好用的 <em>skill</em> 沉淀下来，
            <br />
            让经验不再只住在你一个人的配置里
          </h1>
          <p>提交 · 五维评估 · Fork 改良 · 一键装到自己环境</p>
        </div>
        <div className="hero-stats">
          <div className="stat">
            <b>{stats.count}</b>
            <small>已收录技能</small>
          </div>
          <div className="stat">
            <b>{stats.creators}</b>
            <small>活跃创作者</small>
          </div>
          <div className="stat">
            <b>{stats.ratings}</b>
            <small>真实评分</small>
          </div>
        </div>
      </div>
    </section>
  );
}
