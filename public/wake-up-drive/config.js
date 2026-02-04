export const config = {
  // Visual distortion settings
  maxGlitchIntensity: 0.8,
  realityDecayRate: 0.001,
  
  // World settings
  tileSize: 500,
  maxTilesDistance: 2000,
  roadLength: 1000,
  
  // Network update rate (ms)
  updateRate: 50,
  
  // Car colors now represent "reality fragments"
  carColors: [
    0xff3366, // Corrupted red
    0x33ffcc, // Digital cyan
    0xff99cc, // Memory pink
    0x66ff33, // Glitch green
    0x9933ff, // Dream purple
    0xffcc33, // Consciousness gold
    0x33ccff  // Echo blue
  ],
  
  // The 13 world states/iterations
  worldStates: [
    "MEMORY",
    "ECHO",
    "DREAM",
    "NIGHTMARE",
    "REALITY",
    "GLITCH",
    "VOID", 
    "FUSION",
    "DECAY",
    "FRAGMENT",
    "SYNTHESIS",
    "DISSOLUTION",
    "AWAKENING"
  ],
  
  // Physics settings that become more unstable over time
  maxSteerVal: 0.5,
  maxForce: 500,
  gravityDecayRate: 0.0001,
  physicsStabilityRate: 0.9999,
  
  // Reality breach threshold
  groundThreshold: 0.5,
  minAirTimeToRecord: 0.1,
  
  // Glitch text characters
  glitchChars: "!@#$%^&*<>?",
  
  // Color schemes for each world state
  colorSchemes: {
    MEMORY: {
      sky: 0xffebcd,
      ground: 0xdeb887,
      ambient: 0xffd700
    },
    ECHO: {
      sky: 0x4b0082,
      ground: 0x800080,
      ambient: 0x9400d3
    },
    DREAM: {
      sky: 0x6495ed,
      ground: 0x4682b4,
      ambient: 0x87ceeb
    },
    NIGHTMARE: {
      sky: 0x3b3f54,
      ground: 0x2f4f7f,
      ambient: 0x4577c5
    },
    REALITY: {
      sky: 0x87ceeb,
      ground: 0x6495ed,
      ambient: 0x4682b4
    },
    GLITCH: {
      sky: 0xff69b4,
      ground: 0xff99cc,
      ambient: 0x66ff33
    },
    VOID: {
      sky: 0x000000,
      ground: 0x000000,
      ambient: 0x000000
    },
    FUSION: {
      sky: 0xffa07a,
      ground: 0xffc107,
      ambient: 0xff9900
    },
    DECAY: {
      sky: 0x778899,
      ground: 0x708090,
      ambient: 0x6495ed
    },
    FRAGMENT: {
      sky: 0xff3366,
      ground: 0x33ffcc,
      ambient: 0xff99cc
    },
    SYNTHESIS: {
      sky: 0x66ff33,
      ground: 0x9933ff,
      ambient: 0xffcc33
    },
    DISSOLUTION: {
      sky: 0x33ccff,
      ground: 0xffebcd,
      ambient: 0xdeb887
    },
    AWAKENING: {
      sky: 0xffd700,
      ground: 0x6495ed,
      ambient: 0x4682b4
    }
  }
};