import express from "express";
import cors from "cors";
import {
  CopilotRuntime,
  OpenAIAdapter,
  copilotRuntimeNodeHttpEndpoint,
} from "@copilotkit/runtime";
import OpenAI from "openai";
import * as dotenv from "dotenv";

dotenv.config();

const openai = new OpenAI();
const serviceAdapter = new OpenAIAdapter({ openai: openai as any });

const runtime = new CopilotRuntime();

const copilotHandler = copilotRuntimeNodeHttpEndpoint({
  endpoint: "/copilotkit",
  runtime,
  serviceAdapter,
});

const app = express();

app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "OPTIONS", "PUT", "DELETE", "PATCH"],
    allowedHeaders: ["*"],
  })
);

app.use("/copilotkit", copilotHandler);

const port = Number(process.env.PORT || 4000);
app.listen(port, () => {
  console.log(`🤖 CopilotKit runtime listening at http://localhost:${port}/copilotkit`);
});
