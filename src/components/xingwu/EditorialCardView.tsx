import { useEffect, useState } from 'react';
import { renderEditorialCard, type EditorialCardSpec } from '../../lib/editorialCanvas';

interface EditorialCardViewProps {
  spec: EditorialCardSpec;
  className?: string;
  developKey?: number;
  alt?: string;
}

export function EditorialCardView({
  spec,
  className = '',
  developKey = 0,
  alt,
}: EditorialCardViewProps) {
  const isPurePhotoFastPath =
    spec.style === 'pure' &&
    !spec.serial &&
    !spec.mono &&
    Boolean(spec.imageUrl);

  const [src, setSrc] = useState<string>(spec.imageUrl ?? '');

  useEffect(() => {
    if (isPurePhotoFastPath && spec.imageUrl) {
      setSrc(spec.imageUrl);
      return;
    }
    let cancelled = false;
    renderEditorialCard(spec).then((url) => {
      if (!cancelled && url) {
        setSrc(url);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [
    isPurePhotoFastPath,
    spec.style,
    spec.subject,
    spec.headline,
    spec.subline,
    spec.metaLeft,
    spec.metaRight,
    spec.imageUrl,
    spec.accent,
    spec.serial,
    spec.stamp,
    spec.mono,
  ]);

  return (
    <div
      key={developKey}
      className={`relative overflow-hidden bg-[#ECEAE4] dark:bg-[#161616] aspect-[528/768] ${
        developKey > 0 ? 'develop-reveal' : ''
      } ${className}`}
    >
      {src ? (
        <img
          src={src}
          alt={alt ?? spec.headline}
          className="w-full h-full object-cover block select-none"
          draggable={false}
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center text-xs text-soft-3">
          显影中…
        </div>
      )}
    </div>
  );
}
