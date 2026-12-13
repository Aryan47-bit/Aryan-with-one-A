import http from "node:http";
import { createLocalRunnerHandler } from "./local-cpp-runner.mjs";
import { createBrokerHandler } from "./runner-broker.mjs";

const runnerPort = Number(process.env.RUNNER_PORT ?? 2000);
const brokerPort = Number(process.env.PORT ?? 8787);

const runnerServer = http.createServer(createLocalRunnerHandler(process.env));
runnerServer.listen(runnerPort, "127.0.0.1", () => {
  console.log(`Local dev C++ runner ready at http://127.0.0.1:${runnerPort}`);
});

const brokerEnv = {
  ...process.env,
  RUNNER_ENABLED: "true",
  RUNNER_BASE_URL: `http://127.0.0.1:${runnerPort}`,
  ALLOWED_WEB_ORIGIN: process.env.ALLOWED_WEB_ORIGIN ?? "http://localhost:5173",
};
const brokerServer = http.createServer(createBrokerHandler(brokerEnv));
brokerServer.listen(brokerPort, "127.0.0.1", () => {
  console.log(`CodeLab C++ broker ready at http://127.0.0.1:${brokerPort}`);
});
