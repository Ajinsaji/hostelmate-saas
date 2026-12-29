import React, { memo } from 'react';
import { useTheme } from '../ThemeProvider';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import Card from './Card';

export const StatCard = memo(function StatCard({
  title,
  value,
  icon: Icon,
  trend,
  trendDirection,
  trendLabel,
  statusBadge,
  loading = false,
  sparkline = [],
  onClick,
  className = '',
}) {
  const { colors, radius } = useTheme();

  const isUp = trendDirection === 'up' || (typeof trend === 'string' && trend.startsWith('+'));
  const isDown = trendDirection === 'down' || (typeof trend === 'string' && trend.startsWith('-'));

  const trendColor = isUp
    ? (colors?.accent?.success || '#22C55E')
    : isDown
    ? (colors?.accent?.danger || '#EF4444')
    : (colors?.text?.muted || '#94A3B8');

  const trendBg = isUp
    ? 'rgba(34, 197, 94, 0.12)'
    : isDown
    ? 'rgba(239, 68, 68, 0.12)'
    : 'rgba(255, 255, 255, 0.05)';

  const TrendIcon = isUp ? TrendingUp : isDown ? TrendingDown : Minus;

  // Mini sparkline SVG generator
  const renderSparkline = () => {
    if (!sparkline || sparkline.length < 2) return null;
    const max = Math.max(...sparkline);
    const min = Math.min(...sparkline);
    const range = max - min === 0 ? 1 : max - min;
    const w = 72;
    const h = 24;
    const pad = 2;

    const points = sparkline
      .map((p, idx) => {
        const x = (idx / (sparkline.length - 1)) * (w - pad * 2) + pad;
        const y = h - ((p - min) / range) * (h - pad * 2) - pad;
        return `${idx === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');

    return (
      <svg width={w} height={h} className="overflow-visible" aria-hidden="true">
        <path
          d={points}
          fill="none"
          stroke={trendColor}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  };

  return (
    <Card
      hover={Boolean(onClick)}
      onClick={onClick}
      className={`p-5 flex flex-col justify-between ${className}`}
      style={{
        cursor: onClick ? 'pointer' : 'default',
        minHeight: '124px',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
        <div style={{ minWidth: 0, flex: 1 }}>
          <p
            style={{
              fontSize: '11px',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              color: colors?.text?.secondary || '#94A3B8',
              margin: 0,
            }}
          >
            {title}
          </p>

          {loading ? (
            <div
              className="animate-pulse"
              style={{
                height: '28px',
                width: '100px',
                background: 'rgba(255, 255, 255, 0.08)',
                borderRadius: '8px',
                marginTop: '8px',
              }}
            />
          ) : (
            <h3
              style={{
                fontSize: '24px',
                fontWeight: 800,
                color: colors?.text?.primary || '#FFFFFF',
                letterSpacing: '-0.02em',
                margin: '6px 0 0 0',
                lineHeight: 1.2,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {value ?? '—'}
            </h3>
          )}
        </div>

        {Icon && (
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: radius?.md || '12px',
              background: 'rgba(255, 255, 255, 0.04)',
              border: `1px solid ${colors?.border?.light || 'rgba(255,255,255,0.08)'}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: colors?.accent?.primary || '#22C55E',
              flexShrink: 0,
            }}
          >
            {React.isValidElement(Icon) ? Icon : <Icon size={20} />}
          </div>
        )}
      </div>

      {!loading && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '14px', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            {trend && (
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  fontSize: '11px',
                  fontWeight: 700,
                  color: trendColor,
                  background: trendBg,
                  padding: '2px 8px',
                  borderRadius: '9999px',
                  border: `1px solid ${trendColor}30`,
                }}
              >
                <TrendIcon size={12} />
                <span>{trend}</span>
              </span>
            )}

            {trendLabel && (
              <span style={{ fontSize: '11px', color: colors?.text?.muted || '#94A3B8' }}>
                {trendLabel}
              </span>
            )}

            {statusBadge && (
              <div>{statusBadge}</div>
            )}
          </div>

          {sparkline.length >= 2 && (
            <div style={{ flexShrink: 0 }}>
              {renderSparkline()}
            </div>
          )}
        </div>
      )}
    </Card>
  );
});

export default StatCard;
