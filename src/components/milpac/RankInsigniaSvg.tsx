'use client';

import React from 'react';

interface RankInsigniaSvgProps {
  rankId: number;
  rankTitle?: string;
  className?: string;
}

export function RankInsigniaSvg({
  rankId,
  rankTitle = 'Рядовой',
  className = 'w-16 h-28',
}: RankInsigniaSvgProps) {
  const renderStar = (cx: number, cy: number, r = 6) => {
    const points: string[] = [];
    for (let i = 0; i < 10; i++) {
      const angle = (Math.PI / 5) * i - Math.PI / 2;
      const radius = i % 2 === 0 ? r : r * 0.42;
      const x = cx + radius * Math.cos(angle);
      const y = cy + radius * Math.sin(angle);
      points.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return (
      <polygon
        key={`${cx}-${cy}`}
        points={points.join(' ')}
        fill="url(#goldGrad)"
        stroke="#121316"
        strokeWidth="0.6"
      />
    );
  };

  const renderChevron = (y: number, thick = false) => {
    const h = thick ? 7 : 4.5;
    return (
      <path
        key={`chev-${y}-${thick}`}
        d={`M 16 ${y} L 40 ${y - 10} L 64 ${y} L 64 ${y + h} L 40 ${y - 10 + h} L 16 ${y + h} Z`}
        fill="url(#goldGrad)"
        stroke="#121316"
        strokeWidth="0.6"
      />
    );
  };

  return (
    <div className="flex flex-col items-center gap-1.5">
      <svg
        viewBox="0 0 80 140"
        className={className}
        role="img"
        aria-label={`Погон: ${rankTitle}`}
      >
        <defs>
          <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F3DC9B" />
            <stop offset="50%" stopColor="#C5A059" />
            <stop offset="100%" stopColor="#8E6E32" />
          </linearGradient>
          <linearGradient id="boardGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#1D2026" />
            <stop offset="100%" stopColor="#121316" />
          </linearGradient>
        </defs>

        {/* Контур погона */}
        <polygon
          points="14,132 14,34 40,10 66,34 66,132"
          fill="url(#boardGrad)"
          stroke="#C5A059"
          strokeWidth="2.2"
        />

        {/* Внутренний золотой кант */}
        <polygon
          points="18,128 18,36 40,15 62,36 62,128"
          fill="none"
          stroke="#C5A059"
          strokeOpacity="0.45"
          strokeWidth="1"
        />

        {/* Гербовая пуговица в верхней части */}
        <circle
          cx="40"
          cy="26"
          r="5"
          fill="url(#goldGrad)"
          stroke="#121316"
          strokeWidth="0.8"
        />

        {/* Просветы для офицеров и генералитета */}
        {rankId >= 5 && rankId <= 7 && (
          <line
            x1="40"
            y1="35"
            x2="40"
            y2="127"
            stroke="#C5A059"
            strokeWidth="2.4"
            strokeOpacity="0.85"
          />
        )}

        {rankId >= 8 && rankId <= 9 && (
          <>
            <line
              x1="31"
              y1="35"
              x2="31"
              y2="127"
              stroke="#C5A059"
              strokeWidth="2.2"
              strokeOpacity="0.85"
            />
            <line
              x1="49"
              y1="35"
              x2="49"
              y2="127"
              stroke="#C5A059"
              strokeWidth="2.2"
              strokeOpacity="0.85"
            />
          </>
        )}

        {/* Зигзаг высшего командования для Главнокомандующего (10) */}
        {rankId >= 10 && (
          <path
            d="M 22 44 L 58 56 L 22 68 L 58 80 L 22 92 L 58 104 L 22 116"
            fill="none"
            stroke="#C5A059"
            strokeWidth="2.2"
            strokeOpacity="0.35"
          />
        )}

        {/* Знаки различия по rank_id (1..10) */}
        {/* 0 — Курсант */}
        {rankId === 0 && (
          <text
            x="40"
            y="88"
            textAnchor="middle"
            fill="#C5A059"
            fontSize="24"
            fontWeight="bold"
            fontFamily="monospace"
          >
            К
          </text>
        )}

        {/* 1 — Рядовой (чистый погон с кантом) */}
        {rankId === 1 && (
          <line
            x1="24"
            y1="120"
            x2="56"
            y2="120"
            stroke="#C5A059"
            strokeWidth="1.5"
            strokeOpacity="0.5"
          />
        )}

        {/* 2 — Ефрейтор (1 узкая лычка) */}
        {rankId === 2 && renderChevron(105, false)}

        {/* 3 — Младший сержант (2 узкие лычки) */}
        {rankId === 3 && (
          <>
            {renderChevron(108, false)}
            {renderChevron(97, false)}
          </>
        )}

        {/* 4 — Сержант / Старший сержант (3 лычки + широкая) */}
        {rankId === 4 && (
          <>
            {renderChevron(110, true)}
            {renderChevron(97, false)}
            {renderChevron(87, false)}
          </>
        )}

        {/* 5 — Лейтенант (2 малые звезды на 1 просвете) */}
        {rankId === 5 && (
          <>
            {renderStar(28, 96, 6.2)}
            {renderStar(52, 96, 6.2)}
          </>
        )}

        {/* 6 — Старший лейтенант (3 малые звезды на 1 просвете) */}
        {rankId === 6 && (
          <>
            {renderStar(28, 98, 6.2)}
            {renderStar(52, 98, 6.2)}
            {renderStar(40, 76, 6.2)}
          </>
        )}

        {/* 7 — Капитан (4 малые звезды на 1 просвете) */}
        {rankId === 7 && (
          <>
            {renderStar(28, 102, 6)}
            {renderStar(52, 102, 6)}
            {renderStar(40, 82, 6)}
            {renderStar(40, 62, 6)}
          </>
        )}

        {/* 8 — Майор (1 крупная звезда на 2 просветах) */}
        {rankId === 8 && renderStar(40, 86, 8.5)}

        {/* 9 — Полковник (3 крупные звезды на 2 просветах) */}
        {rankId === 9 && (
          <>
            {renderStar(29, 98, 8)}
            {renderStar(51, 98, 8)}
            {renderStar(40, 74, 8)}
          </>
        )}

        {/* 10 — Главнокомандующий (Большая Имперская Звезда в венке) */}
        {rankId >= 10 && (
          <>
            <circle
              cx="40"
              cy="84"
              r="18"
              fill="none"
              stroke="url(#goldGrad)"
              strokeWidth="2"
              strokeDasharray="4 2"
            />
            {renderStar(40, 84, 12.5)}
          </>
        )}
      </svg>
      <span className="font-mono text-[10px] uppercase tracking-widest text-[#C5A059] text-center">
        РАНГ {rankId} // {rankTitle}
      </span>
    </div>
  );
}
