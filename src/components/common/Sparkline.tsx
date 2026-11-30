import React from 'react';

interface SparklineProps {
  data: number[];
  width?: number;
  height?: number;
  color?: string;
  fillColor?: string;
}

export const Sparkline: React.FC<SparklineProps> = ({
  data,
  width = 96,
  height = 28,
  color = '#244435',
  fillColor = 'rgba(94, 131, 112, 0.18)',
}) => {
  if (!data || data.length < 2) {
    return <div style={{ width, height }} className="bg-[#EFECE6] rounded-md" />;
  }

  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;

  const points = data.map((val, i) => {
    const x = (i / (data.length - 1)) * (width - 4) + 2;
    const y = height - 4 - ((val - min) / range) * (height - 8);
    return `${x},${y}`;
  });

  const pathD = `M ${points.join(' L ')}`;
  const areaD = `${pathD} L ${width - 2},${height} L 2,${height} Z`;

  return (
    <svg width={width} height={height} className="overflow-visible inline-block">
      <path d={areaD} fill={fillColor} />
      <path d={pathD} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      {/* End point marker */}
      {points.length > 0 && (
        <circle
          cx={Number(points[points.length - 1].split(',')[0])}
          cy={Number(points[points.length - 1].split(',')[1])}
          r="2.5"
          fill={color}
        />
      )}
    </svg>
  );
};
