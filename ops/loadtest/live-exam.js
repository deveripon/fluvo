// OBS-02: live exam load test. Run against staging before every live-exam release:
//   k6 run -e BASE=https://api-staging.plusmcq.com -e EXAM=live-41 -e PEAK=50000 ops/loadtest/live-exam.js
//   k6 run ... -e PEAK=100000   (use k6 cloud or several load generators above ~30k VUs)
// Shape: everyone joins in the last 4 minutes, the paper unlocks at one second, answers are
// flushed every 15 s (ADR-006), and most students submit in the final minutes.
import http from "k6/http";
import { check, sleep } from "k6";
import { Rate, Trend } from "k6/metrics";

const BASE = __ENV.BASE ?? "http://localhost:4000";
const EXAM = __ENV.EXAM ?? "live-41";
const PEAK = Number(__ENV.PEAK ?? 50000);
const QUESTIONS = Number(__ENV.QUESTIONS ?? 25);

const paperTime = new Trend("paper_ms", true);
const submitOk = new Rate("submit_ok");

export const options = {
  scenarios: {
    live: {
      executor: "ramping-vus",
      startVUs: 0,
      stages: [
        { duration: "4m", target: PEAK }, // lobby fills
        { duration: "25m", target: PEAK }, // the paper
        { duration: "2m", target: 0 }, // late submits drain
      ],
      gracefulRampDown: "1m",
    },
  },
  thresholds: {
    http_req_failed: ["rate<0.001"],
    "http_req_duration{name:paper}": ["p(95)<300"],
    "http_req_duration{name:answers}": ["p(95)<250"],
    "http_req_duration{name:submit}": ["p(95)<500"],
    submit_ok: ["rate>0.999"],
  },
};

function login(vu) {
  // Staging exposes a load-test OTP bypass for numbers in 01999-xxxxxx; it is off in production.
  const phone = `01999${String(vu).padStart(6, "0")}`;
  const res = http.post(`${BASE}/v1/auth/otp/verify`, JSON.stringify({ phone, code: "000000" }), { headers: { "Content-Type": "application/json" }, tags: { name: "login" } });
  return res.json("accessToken");
}

export default function () {
  const token = login(__VU);
  const headers = { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };

  http.get(`${BASE}/v1/live/${EXAM}`, { headers, tags: { name: "lobby" } });
  sleep(Math.random() * 60);

  const paper = http.get(`${BASE}/v1/exams/${EXAM}`, { headers, tags: { name: "paper" } });
  paperTime.add(paper.timings.duration);
  check(paper, { "paper 200": (r) => r.status === 200 });

  const answers = [];
  for (let i = 0; i < QUESTIONS; i += 1) {
    sleep(20 + Math.random() * 60);
    answers.push({ questionId: `q${i}`, choice: Math.floor(Math.random() * 4), ms: 30000 });
    if (i % 4 === 3) http.put(`${BASE}/v1/exams/${EXAM}/answers`, JSON.stringify({ answers }), { headers, tags: { name: "answers" } });
  }

  const submit = http.post(`${BASE}/v1/exams/${EXAM}/submit`, JSON.stringify({ answers, events: [] }), { headers, tags: { name: "submit" } });
  submitOk.add(submit.status === 200 || submit.status === 202);
}
