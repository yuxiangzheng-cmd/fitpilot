import { FilesetResolver, PoseLandmarker } from '@mediapipe/tasks-vision'

let instance = null
let pending = null

export const MODEL_PATH = `${import.meta.env.BASE_URL}models/pose_landmarker_lite.task`
export const WASM_PATH = `${import.meta.env.BASE_URL}mediapipe`

async function create(delegate) {
  const vision = await FilesetResolver.forVisionTasks(WASM_PATH)
  return PoseLandmarker.createFromOptions(vision, {
    baseOptions: { modelAssetPath: MODEL_PATH, delegate },
    runningMode: 'VIDEO',
    numPoses: 1,
    minPoseDetectionConfidence: 0.5,
    minPosePresenceConfidence: 0.5,
    minTrackingConfidence: 0.5,
    outputSegmentationMasks: false,
  })
}

export async function getLandmarker() {
  if (instance) return instance
  if (!pending) {
    pending = (async () => {
      try {
        instance = await create('GPU')
      } catch {
        instance = await create('CPU')
      }
      return instance
    })()
  }
  return pending
}

export const CONNECTIONS = [
  [11, 12], [11, 13], [13, 15], [12, 14], [14, 16], [11, 23], [12, 24], [23, 24],
  [23, 25], [24, 26], [25, 27], [26, 28], [27, 29], [28, 30], [29, 31], [30, 32],
  [0, 11], [0, 12], [0, 7], [0, 8], [7, 9], [8, 10],
]

// Landmarks used for each tracked exercise: [left joints, right joints] as (a, vertex, b).
export const TRACK_DEFS = {
  squat: {
    label: 'Bodyweight Squat',
    joint: 'Knee',
    joints: [[23, 25, 27], [24, 26, 28]],
    extra: [11, 12],
    down: 115,
    up: 155,
    phases: { up: 'Standing tall', down: 'Bottom of squat', descending: 'Sitting back and down', ascending: 'Driving up' },
    positionHint: 'Step back so your hips, knees and ankles are all in frame, and face the camera at a slight angle.',
  },
  curl: {
    label: 'Bicep Curl',
    joint: 'Elbow',
    joints: [[11, 13, 15], [12, 14, 16]],
    extra: [23, 24],
    down: 65,
    up: 150,
    phases: { up: 'Arms extended', down: 'Curl at the top', descending: 'Lowering slowly', ascending: 'Curling up' },
    positionHint: 'Make sure both shoulders, elbows and wrists are visible, with your upper body in frame.',
  },
}
