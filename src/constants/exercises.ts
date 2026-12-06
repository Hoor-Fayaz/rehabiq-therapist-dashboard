import { ExerciseDefinition } from '../types';

/**
 * The 8 Supported RehabIQ Exercises with exercise-specific anatomical angle
 * definitions, default targets, and clinically configurable limits.
 *
 * Supported IDs: 1, 2, 3, 5, 6, 7, 9, 10
 * Removed exercises (4: Arm Raising, 8: Seated Knee Flexion/Extension,
 * 11: Trunk Lateral Bending, 12: Trunk Rotation) are strictly excluded.
 */
export const SUPPORTED_8_EXERCISES: ExerciseDefinition[] = [
  {
    exercise_id: 1,
    name: 'Shoulder Abduction',
    name_ur: 'کندھے کو سائیڈ سے اوپر اٹھانا (شولڈر ایبڈکشن)',
    target_area: 'Shoulder and upper body',
    typical_context:
      'Frozen shoulder (adhesive capsulitis); shoulder stiffness; reduced shoulder range of motion',
    candidate_dataset: 'MobiPhysio [7] — exercise video.',
    capture_view: 'Frontal',
    recommended_camera_setup: 'Frontal; keep both shoulders, elbows and wrists visible.',
    required_joints: [
      'left_shoulder',
      'right_shoulder',
      'left_elbow',
      'right_elbow',
      'left_wrist',
      'right_wrist',
    ],
    default_target_range: 90,
    min_target_angle: 30,
    max_target_angle: 150,
    anatomical_angle_definition:
      'Frontal-plane glenohumeral abduction angle between trunk axis and raised upper arm (0° arm at side, 90° horizontal).',
    supports_side_selection: false,
    default_sets: 3,
    default_reps: 12,
    instructions_en: 'Stand upright facing the camera and raise your arm sideways to shoulder height.',
    instructions_ur: 'کیمرے کے سامنے سیدھے کھڑے ہوں اور بازو کو سائیڈ سے کندھے کی اونچائی تک اٹھائیں۔',
  },
  {
    exercise_id: 2,
    name: 'Shoulder External Rotation',
    name_ur: 'کندھے کی بیرونی گردش (شولڈر ایکسٹرنل روٹیشن)',
    target_area: 'Shoulder and upper body',
    typical_context:
      'Rotator cuff disorders; shoulder stiffness; reduced external rotation',
    candidate_dataset: 'MobiPhysio [7] — exercise video.',
    capture_view: 'Frontal or slight oblique',
    recommended_camera_setup:
      'Frontal or slight oblique; keep upper arms and forearms visible.',
    required_joints: [
      'left_shoulder',
      'right_shoulder',
      'left_elbow',
      'right_elbow',
      'left_wrist',
      'right_wrist',
    ],
    default_target_range: 60,
    min_target_angle: 20,
    max_target_angle: 90,
    anatomical_angle_definition:
      'Outward forearm external rotation angle from neutral midline with elbow flexed ~90° at the side.',
    supports_side_selection: true,
    default_sets: 3,
    default_reps: 10,
    instructions_en: 'Keep your elbow bent at 90 degrees close to your side and rotate your forearm outward.',
    instructions_ur: 'کہنی کو 90 درجے پر موڑ کر جسم کے قریب رکھیں اور کلائی کو باہر کی طرف گھمائیں۔',
  },
  {
    exercise_id: 3,
    name: 'Shoulder Circumduction',
    name_ur: 'کندھے کی گول حرکت (شولڈر سرکمڈکشن)',
    target_area: 'Shoulder and upper body',
    typical_context:
      'Frozen shoulder; shoulder stiffness; restricted shoulder movement',
    candidate_dataset: 'MobiPhysio [7] — exercise video.',
    capture_view: 'Frontal',
    recommended_camera_setup:
      'Frontal; frame head to waist with both arms unobstructed.',
    required_joints: [
      'nose',
      'left_shoulder',
      'right_shoulder',
      'left_elbow',
      'right_elbow',
      'left_wrist',
      'right_wrist',
      'left_hip',
      'right_hip',
    ],
    default_target_range: 110,
    min_target_angle: 45,
    max_target_angle: 160,
    anatomical_angle_definition:
      'Peak shoulder elevation angle reached through the controlled circular circumduction arc.',
    supports_side_selection: true,
    default_sets: 2,
    default_reps: 10,
    instructions_en: 'Perform controlled circular shoulder motions keeping both arms unobstructed.',
    instructions_ur: 'دونوں بازو واضح رکھتے ہوئے کندھے کو آہستہ اور متوازن گول دائرے میں گھمائیں۔',
  },
  {
    exercise_id: 5,
    name: 'Hip Flexion',
    name_ur: 'کولہے کا آگے کی طرف جھکاؤ یا گھٹنا اٹھانا (ہپ فلیکشن)',
    target_area: 'Hip and lower limb',
    typical_context:
      'Hip osteoarthritis; hip stiffness; restricted hip movement',
    candidate_dataset: 'MobiPhysio [7] — exercise video.',
    capture_view: 'Side view',
    recommended_camera_setup:
      'Side view; include trunk, hip, knee and foot.',
    required_joints: [
      'left_shoulder',
      'left_hip',
      'left_knee',
      'left_ankle',
    ],
    default_target_range: 85,
    min_target_angle: 25,
    max_target_angle: 120,
    anatomical_angle_definition:
      'Sagittal-plane hip flexion excursion angle of the thigh relative to the trunk axis (0° neutral, 90° thigh perpendicular).',
    supports_side_selection: true,
    default_sets: 3,
    default_reps: 10,
    instructions_en: 'Stand in side view and raise your knee up toward hip level while keeping your torso upright.',
    instructions_ur: 'سائیڈ کیمرے کے سامنے کھڑے ہو کر گھٹنا کولہے کی اونچائی تک اٹھائیں اور کمر سیدھی رکھیں۔',
  },
  {
    exercise_id: 6,
    name: 'Leg Abduction',
    name_ur: 'ٹانگ کو باہر کی طرف اٹھانا (سٹینڈنگ ہپ ایبڈکشن)',
    target_area: 'Hip and lower limb',
    typical_context:
      'Hip abductor weakness; hip osteoarthritis; reduced pelvic stability',
    candidate_dataset: 'REHAB24-6 [6] — exercise video.',
    capture_view: 'Frontal',
    recommended_camera_setup:
      'Frontal; include pelvis and both legs/feet.',
    required_joints: [
      'left_hip',
      'right_hip',
      'left_knee',
      'right_knee',
      'left_ankle',
      'right_ankle',
    ],
    default_target_range: 50,
    min_target_angle: 15,
    max_target_angle: 65,
    anatomical_angle_definition:
      'Frontal-plane standing hip abduction angle of the lifted leg away from the vertical plumb line (0° standing neutral).',
    supports_side_selection: true,
    default_sets: 3,
    default_reps: 12,
    instructions_en: 'Stand facing the camera and lift one leg outward to the side without leaning your torso.',
    instructions_ur: 'کیمرے کے سامنے کھڑے ہوں اور ٹانگ کو سائیڈ پر اٹھائیں بغیر دھڑ کو جھکائے۔',
  },
  {
    exercise_id: 7,
    name: 'Squat',
    name_ur: 'اسکواٹ (بیٹھنے اور اٹھنے کی ورزش)',
    target_area: 'Hip and lower limb',
    typical_context:
      'Knee osteoarthritis; lower-limb weakness; functional mobility limitations',
    candidate_dataset: 'REHAB24-6 [6] — exercise video.',
    capture_view: 'Side or front-oblique',
    recommended_camera_setup:
      'Side or front-oblique; keep head, hips, knees and feet in frame.',
    required_joints: [
      'left_hip',
      'right_hip',
      'left_knee',
      'right_knee',
      'left_ankle',
      'right_ankle',
    ],
    default_target_range: 90,
    min_target_angle: 30,
    max_target_angle: 120,
    anatomical_angle_definition:
      'Bilateral knee flexion excursion angle from full standing extension (0° straight legs, 90° thighs parallel).',
    supports_side_selection: false,
    default_sets: 3,
    default_reps: 10,
    instructions_en: 'Bend your knees and lower your hips as if sitting into a chair, then return to standing.',
    instructions_ur: 'گھٹنوں کو موڑ کر کرسی پر بیٹھنے کے انداز میں نیچے آئیں اور پھر سیدھے کھڑے ہوں۔',
  },
  {
    exercise_id: 9,
    name: 'Forward Lunge',
    name_ur: 'فارورڈ لنج (آگے قدم بڑھا کر گھٹنا موڑنا)',
    target_area: 'Hip and lower limb',
    typical_context:
      'Knee or hip osteoarthritis; lower-limb weakness; impaired functional movement',
    candidate_dataset: 'ExeCheck [21]',
    capture_view: 'Side or front-oblique',
    recommended_camera_setup:
      'Side or front-oblique; full body and both feet visible.',
    required_joints: [
      'left_hip',
      'right_hip',
      'left_knee',
      'right_knee',
      'left_ankle',
      'right_ankle',
    ],
    default_target_range: 95,
    min_target_angle: 30,
    max_target_angle: 115,
    anatomical_angle_definition:
      'Front-leg knee flexion excursion angle from standing neutral (0° straight, 90°–95° standard lunge depth).',
    supports_side_selection: true,
    default_sets: 2,
    default_reps: 8,
    instructions_en: 'Step one foot forward and lower your body until both knees bend comfortably toward target depth.',
    instructions_ur: 'ایک پاؤں آگے بڑھائیں اور دونوں گھٹنوں کو ہدف زاویے تک موڑتے ہوئے نیچے آئیں۔',
  },
  {
    exercise_id: 10,
    name: 'Lumbar Flexion',
    name_ur: 'کمر کا آگے جھکاؤ (لمبر فلیکشن)',
    target_area: 'Back and trunk',
    typical_context:
      'Nonspecific low back pain; lumbar stiffness; reduced trunk flexion',
    candidate_dataset: 'MobiPhysio [7] — exercise video.',
    capture_view: 'Side view',
    recommended_camera_setup:
      'Side view; include shoulders, hips and pelvis.',
    required_joints: [
      'left_shoulder',
      'left_hip',
      'left_knee',
      'left_ankle',
    ],
    default_target_range: 60,
    min_target_angle: 20,
    max_target_angle: 90,
    anatomical_angle_definition:
      'Sagittal-plane trunk/lumbar flexion excursion angle from upright neutral (or supine knee-to-chest lumbar flexion).',
    supports_side_selection: false,
    default_sets: 2,
    default_reps: 10,
    instructions_en: 'Stand sideways to camera, gently bend forward at the hips and lower back within comfortable range.',
    instructions_ur: 'کیمرے کے سائیڈ پر کھڑے ہوں اور کمر کو آرام دہ حد تک آگے کی طرف جھکائیں۔',
  },
];

export const SUPPORTED_EXERCISE_IDS = SUPPORTED_8_EXERCISES.map((ex) => ex.exercise_id);

export function getSupportedExerciseById(exerciseId: number): ExerciseDefinition | undefined {
  return SUPPORTED_8_EXERCISES.find((ex) => ex.exercise_id === exerciseId);
}

export interface TargetAngleValidationResult {
  valid: boolean;
  value?: number;
  error?: string;
}

export function validateTargetAngle(
  exerciseId: number,
  rawValue: number | string | null | undefined
): TargetAngleValidationResult {
  const ex = getSupportedExerciseById(exerciseId);
  if (!ex) {
    return {
      valid: false,
      error: `Exercise #${exerciseId} is not one of the 8 supported exercises.`,
    };
  }

  if (rawValue === null || rawValue === undefined || String(rawValue).trim() === '') {
    return {
      valid: false,
      error: `Enter a target angle between ${ex.min_target_angle}° and ${ex.max_target_angle}°.`,
    };
  }

  const numeric = typeof rawValue === 'number' ? rawValue : Number(String(rawValue).trim());
  if (!Number.isFinite(numeric)) {
    return {
      valid: false,
      error: 'Target angle must be a valid number in degrees.',
    };
  }

  if (numeric < ex.min_target_angle || numeric > ex.max_target_angle) {
    return {
      valid: false,
      error: `Target angle for ${ex.name} must be between ${ex.min_target_angle}° and ${ex.max_target_angle}°.`,
    };
  }

  return {
    valid: true,
    value: Math.round(numeric * 10) / 10,
  };
}

export function isTargetAngleCustomized(exerciseId: number, targetAngle: number): boolean {
  const ex = getSupportedExerciseById(exerciseId);
  if (!ex || !Number.isFinite(targetAngle)) return false;
  return Math.abs(targetAngle - ex.default_target_range) > 1e-6;
}
