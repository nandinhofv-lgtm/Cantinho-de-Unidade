import { useState } from 'react';
import { UnitDefinition } from '../types/scoring';

interface UnitEmblemProps {
  unit: UnitDefinition;
  size?: 'sm' | 'md' | 'lg';
}

export function UnitEmblem({ unit, size = 'md' }: UnitEmblemProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const imgSize =
    size === 'sm' ? 'w-9 h-9' : size === 'lg' ? 'w-14 h-14' : 'w-11 h-11';
  const clipId = `shield-${unit.id}-${size}`;

  if (imgFailed || !unit.emblemUrl) {
    return (
      <svg
        viewBox="0 0 36 36"
        className={`${imgSize} shrink-0`}
        aria-hidden="true"
      >
        <defs>
          <clipPath id={clipId}>
            <path d="M18 3L31 7.5V17.5C31 25.2 25.4 30.8 18 33.5C10.6 30.8 5 25.2 5 17.5V7.5L18 3Z" />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipId})`}>
          {unit.tertiaryColor ? (
            <>
              <rect x="0" y="0" width="12" height="36" fill={unit.primaryColor} />
              <rect x="12" y="0" width="12" height="36" fill={unit.secondaryColor} />
              <rect x="24" y="0" width="12" height="36" fill={unit.tertiaryColor} />
            </>
          ) : (
            <>
              <rect x="0" y="0" width="18" height="36" fill={unit.primaryColor} />
              <rect x="18" y="0" width="18" height="36" fill={unit.secondaryColor} />
            </>
          )}
        </g>
        <path
          d="M18 3L31 7.5V17.5C31 25.2 25.4 30.8 18 33.5C10.6 30.8 5 25.2 5 17.5V7.5L18 3Z"
          fill="none"
          stroke="#0F172A"
          strokeOpacity="0.18"
          strokeWidth="1.5"
        />
      </svg>
    );
  }

  return (
    <img
      src={unit.emblemUrl}
      alt={`Escudo da unidade ${unit.name}`}
      referrerPolicy="no-referrer"
      onError={() => setImgFailed(true)}
      className={`${imgSize} shrink-0 object-contain`}
    />
  );
}
