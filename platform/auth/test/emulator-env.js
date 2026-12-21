// The settings the Firebase functions emulator gives every function it runs (firebase-tools,
// functionsEmulator.getEmulatorEnvs). With them, Firebase's wrapper skips checking the blocking-check token's
// signature and audience, as it does in the functions emulator: the Auth emulator's tokens are unsigned and name a
// local address. On ks-learn-dev the wrapper checks both. Imported first by harness.js, before firebase-functions
// reads these settings.
process.env.FUNCTIONS_EMULATOR = "true";
process.env.FIREBASE_DEBUG_MODE = "true";
process.env.FIREBASE_DEBUG_FEATURES = JSON.stringify({ skipTokenVerification: true });
