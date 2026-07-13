import type { SkillPackageManifest } from '@/lib/types';

function sizeLabel(size: number): string {
  return size < 1024 ? `${size} B` : `${(size / 1024).toFixed(1)} KB`;
}

export function PackageTree({ manifest }: { manifest: SkillPackageManifest }) {
  return (
    <div className="package-tree">
      {manifest.files.map((file) => (
        <div className="package-tree-row" key={file.path}>
          <code>{file.path === manifest.root ? `📖 ${file.path}` : `📄 ${file.path}`}</code>
          <span>{sizeLabel(file.size)}</span>
        </div>
      ))}
    </div>
  );
}
