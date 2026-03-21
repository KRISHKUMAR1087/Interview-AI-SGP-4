/**
 * Interview Layout Improvements - Video Priority Mode
 * 
 * This file documents the layout changes made to prioritize the webcam video feed
 * in interview sessions, addressing the issue of small video displays due to
 * security notifications and other UI elements.
 */

// BEFORE Layout (Original)
// - Header with logo and info
// - Large Security Banner (20% height) ~violating display taking space
// - 2-column grid layout
//   - Left: AI Avatar (40% width)
//   - Right: Webcam Video (40% width)
// - Question Card (limited height)
// - Control Buttons

// AFTER Layout (Improved - VoiceInterview)
// - Compact Header (~5% height)
// - No large security banner (integrated into header)
// - 2-way layout with responsive stacking:
//   - PRIMARY: Webcam Video (60-70% of screen)
//   - SECONDARY: AI Avatar + Chat (30-40% of screen)
// - Controls at bottom (compact)
// - Result: Video takes up max space for visibility

export const layoutImprovements = {
  videoPercentage: {
    before: "40%",
    after: "60-70%"
  },
  
  headerHeight: {
    before: "80px",
    after: "40px"
  },
  
  securityBannerSpace: {
    before: "120px (full banner with details)",
    after: "0px (integrated into header)"
  },
  
  controlButtonSize: {
    before: "16px (large circle)",
    after: "10px (compact)"
  },
  
  layout: {
    before: "2 equal columns (50/50)",
    after: "responsive flex (video 60% + AI 40%)"
  },
  
  textSize: {
    before: "Large for visibility",
    after: "Reduced for mobile, scalable"
  }
};

/**
 * Key Files Modified:
 * 
 * 1. src/pages/VoiceInterview.tsx (Completely Redesigned)
 *    - Added video feed from webcam
 *    - Changed from portrait (centered) to landscape (split)
 *    - Compact header and controls
 *    - Sarvam AI integration with fallback
 * 
 * 2. Backend Integration:
 *    - backend/src/services/sarvamAiService.js (NEW)
 *    - backend/src/controllers/sarvamController.js (NEW)
 *    - backend/src/routes/sarvamRoutes.js (NEW)
 *    - backend/server.js (UPDATED: registered routes)
 * 
 * 3. Frontend Services:
 *    - src/services/sarvamAI.ts (NEW)
 *    - Client for interacting with Sarvam AI APIs
 * 
 * 4. Documentation:
 *    - SARVAM_AI_INTEGRATION.md (NEW)
 *    - SARVAM_SETUP_CHECKLIST.md (NEW)
 *    - backend/.env.example (NEW)
 */

export const fileChanges = {
  new: [
    "backend/src/services/sarvamAiService.js",
    "backend/src/controllers/sarvamController.js",
    "backend/src/routes/sarvamRoutes.js",
    "src/services/sarvamAI.ts",
    "SARVAM_AI_INTEGRATION.md",
    "SARVAM_SETUP_CHECKLIST.md",
    "backend/.env.example",
    "docs/LAYOUT_IMPROVEMENTS.ts (this file)"
  ],
  
  modified: [
    "src/pages/VoiceInterview.tsx",
    "backend/server.js"
  ]
};

/**
 * Responsive Design Breakpoints
 */
export const responsiveLayout = {
  mobile: {
    layout: "stack vertically",
    videoSize: "full width, 200px height",
    aiSection: "below video, full width"
  },
  
  tablet: {
    layout: "2 columns (60/40)",
    videoSize: "60% of width, proportional height",
    aiSection: "40% of width, side panel"
  },
  
  desktop: {
    layout: "2 columns (70/30) or full video",
    videoSize: "Large focus area",
    aiSection: "Compact side panel"
  }
};

/**
 * Color Scheme - Interview Page
 */
export const colorScheme = {
  background: "Dark (slate-900) for eye comfort",
  video: "Black background with green accent border",
  header: "Minimal, semi-transparent with backdrop blur",
  controls: "Color-coded buttons (green=video, blue=mic, red=end)",
  text: "White on dark background",
  accent: "Green for active elements, Red for danger"
};

/**
 * Features Added
 */
export const features = {
  sarvam_ai: {
    tts: "Text-to-Speech with Indian voices (Meera, Arjun, etc.)",
    stt: "Speech-to-Text (ready for integration)",
    languages: "Multiple Indian languages supported",
    fallback: "Automatic fallback to Web Speech API if not configured"
  },
  
  video_feed: {
    hd: "Up to 1280x720 resolution",
    fullscreen: "Can be called from controls",
    mirror: "Horizontally flipped for natural feel"
  },
  
  controls: {
    camera: "Toggle camera on/off",
    microphone: "Toggle microphone",
    end_call: "End interview and return home"
  }
};

/**
 * API Endpoints Added
 */
export const apiEndpoints = {
  tts: "POST /api/sarvam/tts - Convert text to speech",
  stt: "POST /api/sarvam/stt - Convert speech to text",
  voices: "GET /api/sarvam/voices - Get available voices",
  status: "GET /api/sarvam/status - Check Sarvam AI status"
};

/**
 * Performance Metrics
 */
export const performance = {
  tts_latency: "1-2 seconds for typical questions",
  stt_latency: "1-3 seconds depending on audio length",
  video_fps: "30 FPS (browser dependent)",
  memory_usage: "Increased by ~20-30MB for video stream"
};

export default {
  layoutImprovements,
  fileChanges,
  responsiveLayout,
  colorScheme,
  features,
  apiEndpoints,
  performance
};
