import React, { useRef, useEffect } from 'react';
import { SkeletonJoint } from '../../types';

interface SkeletonViewerProps {
  joints: SkeletonJoint[];
  showLabels?: boolean;
  className?: string;
  width?: number;
  height?: number;
}

// 17 standard joint connections mapped to COCO / MediaPipe topological pairs
const SKELETON_BONES: Array<{
  from: string;
  to: string;
  side: 'left' | 'right' | 'axial';
}> = [
  // Head / Axial
  { from: 'left_ear', to: 'left_eye', side: 'left' },
  { from: 'right_ear', to: 'right_eye', side: 'right' },
  { from: 'left_eye', to: 'nose', side: 'left' },
  { from: 'right_eye', to: 'nose', side: 'right' },
  { from: 'nose', to: 'left_shoulder', side: 'axial' },
  { from: 'nose', to: 'right_shoulder', side: 'axial' },
  { from: 'left_shoulder', to: 'right_shoulder', side: 'axial' },
  { from: 'left_shoulder', to: 'left_hip', side: 'axial' },
  { from: 'right_shoulder', to: 'right_hip', side: 'axial' },
  { from: 'left_hip', to: 'right_hip', side: 'axial' },

  // Left Arm (Cerulean Blue #4A90D9)
  { from: 'left_shoulder', to: 'left_elbow', side: 'left' },
  { from: 'left_elbow', to: 'left_wrist', side: 'left' },

  // Right Arm (Warm Amber #E89846)
  { from: 'right_shoulder', to: 'right_elbow', side: 'right' },
  { from: 'right_elbow', to: 'right_wrist', side: 'right' },

  // Left Leg (Cerulean Blue #4A90D9)
  { from: 'left_hip', to: 'left_knee', side: 'left' },
  { from: 'left_knee', to: 'left_ankle', side: 'left' },

  // Right Leg (Warm Amber #E89846)
  { from: 'right_hip', to: 'right_knee', side: 'right' },
  { from: 'right_knee', to: 'right_ankle', side: 'right' },
];

export const SkeletonViewer: React.FC<SkeletonViewerProps> = ({
  joints,
  showLabels = false,
  className = '',
  width = 500,
  height = 500,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, width, height);

    // Map joints by name for fast lookup
    const jointMap = new Map<string, SkeletonJoint>();
    joints.forEach((j) => jointMap.set(j.name, j));

    // Draw Bones
    SKELETON_BONES.forEach((bone) => {
      const p1 = jointMap.get(bone.from);
      const p2 = jointMap.get(bone.to);

      if (p1 && p2 && p1.confidence > 0.4 && p2.confidence > 0.4) {
        ctx.beginPath();
        ctx.moveTo(p1.x * width, p1.y * height);
        ctx.lineTo(p2.x * width, p2.y * height);

        // Color coding
        if (bone.side === 'left') {
          ctx.strokeStyle = '#4A90D9'; // Cerulean Blue
          ctx.lineWidth = 4;
        } else if (bone.side === 'right') {
          ctx.strokeStyle = '#E89846'; // Warm Amber
          ctx.lineWidth = 4;
        } else {
          ctx.strokeStyle = '#F8FAFC'; // Axial Ivory
          ctx.lineWidth = 3.5;
        }

        ctx.lineCap = 'round';
        ctx.shadowColor = 'rgba(0, 0, 0, 0.4)';
        ctx.shadowBlur = 4;
        ctx.stroke();
      }
    });

    // Reset shadow
    ctx.shadowBlur = 0;

    // Draw Joint Nodes
    joints.forEach((j) => {
      if (j.confidence < 0.4) return;
      const x = j.x * width;
      const y = j.y * height;

      // Outer ring
      ctx.beginPath();
      ctx.arc(x, y, 6, 0, 2 * Math.PI);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = j.name.startsWith('left')
        ? '#4A90D9'
        : j.name.startsWith('right')
        ? '#E89846'
        : '#244435';
      ctx.stroke();

      // Center dot
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, 2 * Math.PI);
      ctx.fillStyle = j.name.startsWith('left')
        ? '#4A90D9'
        : j.name.startsWith('right')
        ? '#E89846'
        : '#244435';
      ctx.fill();

      if (showLabels) {
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '10px Inter, sans-serif';
        ctx.fillText(j.name, x + 8, y + 3);
      }
    });
  }, [joints, width, height, showLabels]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className={`absolute inset-0 w-full h-full pointer-events-none ${className}`}
    />
  );
};
