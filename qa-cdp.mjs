import { spawn } from "node:child_process";
import { writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const port = 9341;
const edge = spawn("C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe", [
  "--headless=new",
  "--disable-gpu",
  "--hide-scrollbars",
  `--remote-debugging-port=${port}`,
  `--user-data-dir=${join(tmpdir(), `mugeesh-qa-${Date.now()}`)}`,
  "about:blank"
], { stdio: "ignore" });

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
for (let attempt = 0; attempt < 50; attempt += 1) {
  try {
    if ((await fetch(`http://127.0.0.1:${port}/json/version`)).ok) break;
  } catch {}
  await delay(100);
}

const page = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: "PUT" })).json();
const socket = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  socket.addEventListener("open", resolve, { once: true });
  socket.addEventListener("error", reject, { once: true });
});

let id = 0;
const pending = new Map();
socket.addEventListener("message", ({ data }) => {
  const message = JSON.parse(data);
  if (!message.id || !pending.has(message.id)) return;
  const task = pending.get(message.id);
  pending.delete(message.id);
  message.error ? task.reject(new Error(message.error.message)) : task.resolve(message.result);
});

function send(method, params = {}) {
  const requestId = ++id;
  socket.send(JSON.stringify({ id: requestId, method, params }));
  return new Promise((resolve, reject) => pending.set(requestId, { resolve, reject }));
}

await send("Page.enable");
await send("Runtime.enable");
await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
const url = "file:///C:/Users/mugee/OneDrive/Documents/mugeesh%20Portfolio/index.html?v=qa2";

async function capture(width, height, selector, output) {
  await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: width < 600 });
  await send("Page.navigate", { url });
  await delay(900);
  await send("Runtime.evaluate", { expression: `document.getElementById("loader")?.remove();document.querySelectorAll(".reveal").forEach((el)=>el.classList.add("visible"));document.querySelector(${JSON.stringify(selector)}).scrollIntoView({block:"start"});` });
  await delay(250);
  const image = await send("Page.captureScreenshot", { format: "png", fromSurface: true });
  await writeFile(output, Buffer.from(image.data, "base64"));
}

await capture(1440, 1000, "#home", "qa-hero.png");
await capture(390, 1000, "#skills", "qa-skills.png");
await capture(390, 1000, "#contact", "qa-contact.png");
socket.close();
edge.kill();
