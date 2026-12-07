import { spawn } from "node:child_process";

const projectId = "baylee-booking";
const emulatorEnv = {
  ...process.env,
  GCLOUD_PROJECT: projectId,
  FIREBASE_AUTH_EMULATOR_HOST: process.env.FIREBASE_AUTH_EMULATOR_HOST || "127.0.0.1:9099",
  FIRESTORE_EMULATOR_HOST: process.env.FIRESTORE_EMULATOR_HOST || "127.0.0.1:8080",
};

const firebase = spawn(
  process.env.FIREBASE_CLI || "firebase",
  ["emulators:start", "--project", projectId, "--only", "auth,firestore"],
  { stdio: ["inherit", "pipe", "pipe"], env: emulatorEnv },
);

let seedStarted = false;
let outputBuffer = "";

function handleOutput(chunk, stream) {
  const output = chunk.toString();
  stream.write(output);
  outputBuffer = (outputBuffer + output).slice(-4000);

  if (!seedStarted && /All emulators ready/i.test(outputBuffer)) {
    seedStarted = true;
    console.log("Emulators are ready; seeding test users…");
    const seed = spawn(process.execPath, ["scripts/seed.js"], {
      stdio: "inherit",
      env: emulatorEnv,
    });
    seed.on("error", (error) => console.error("Could not start seed script:", error));
    seed.on("exit", (code) => {
      if (code !== 0) console.error(`Seed script exited with code ${code ?? "unknown"}.`);
    });
  }
}

firebase.stdout.on("data", (chunk) => handleOutput(chunk, process.stdout));
firebase.stderr.on("data", (chunk) => handleOutput(chunk, process.stderr));
firebase.on("error", (error) => {
  console.error("Could not start Firebase CLI:", error.message);
  process.exitCode = 1;
});
firebase.on("exit", (code) => {
  process.exitCode = code ?? 1;
});

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => firebase.kill(signal));
}
