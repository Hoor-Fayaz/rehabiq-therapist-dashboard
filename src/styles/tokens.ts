/**
 * RehabIQ Centralized Design Tokens
 * Reconciled directly with the existing RehabIQ patient mobile application (src/theme/index.ts)
 * and the approved FYP Proposal (Figures A5, A6, A7).
 */

export const REHABIQ_COLORS = {
  // Brand Greens
  primary: '#244435',        // Deep Forest Green
  primaryPanel: '#2D4F3E',   // Dominant Hero Panel Forest Green
  primaryLight: '#E6F0EC',   // Soft Sage tint
  primaryDark: '#193126',    // Dark Forest press state
  sage: '#5E8370',           // Muted Sage Green accent
  sageLight: '#7A9E8B',      // Lighter Sage for arcs & progress bars
  movementArc: '#2D6A5A',    // Curved exercise movement arc

  // Surfaces & Backgrounds
  background: '#F7F6F2',     // Warm Off-White / Alabaster
  surface: '#FFFFFF',        // Pure Clean White elevated cards
  surfaceMuted: '#EFECE6',   // Subtle warm stone muted surface
  surfaceSage: '#E6F0EC',    // Soft Sage card tint
  surfaceCream: '#F4EFE6',   // Warm Cream card tint
  surfaceSlate: '#ECEEF6',   // Soft Lavender-Slate card tint

  // Typography
  textPrimary: '#18221D',    // Deep Forest Charcoal
  textSecondary: '#526058',  // Soft Charcoal-Sage
  textMuted: '#78857D',      // Muted Grey-Sage

  // Borders & Dividers
  border: '#E4E2DC',
  borderSubtle: '#ECEAE4',

  // Semantic Feedback
  success: '#2E6F4E',
  successBg: '#E5F2EC',
  warning: '#C88A2B',        // Restrained Amber
  warningBg: '#FDF3E1',
  danger: '#B84A4A',         // Muted Medical Red
  dangerBg: '#FCEAEA',

  // 17-Joint Bilateral Pose Tracking (Proposal Figure A7 & Section 7.1)
  poseLeftBlue: '#4A90D9',   // Left limbs (Cerulean Blue)
  poseRightAmber: '#E89846', // Right limbs (Warm Amber)
  poseCenterWhite: '#F8FAFC',// Axial spine / head (Crisp Ivory)
  poseJointRing: '#FFFFFF',
} as const;

export const REHABIQ_SHADOWS = {
  subtle: '0 1px 3px 0 rgba(24, 34, 29, 0.05), 0 1px 2px -1px rgba(24, 34, 29, 0.05)',
  card: '0 4px 16px -2px rgba(24, 34, 29, 0.06), 0 2px 6px -2px rgba(24, 34, 29, 0.04)',
  panel: '0 10px 25px -5px rgba(24, 34, 29, 0.08), 0 8px 10px -6px rgba(24, 34, 29, 0.04)',
} as const;
