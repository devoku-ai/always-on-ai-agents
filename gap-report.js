#!/usr/bin/env node
// gap-report.js: read an agent run log and report what the host cost you.
// Node 18 or newer, standard library only. No network, no model calls.
"use strict";
const fs = require("fs");

// Causes that come from where the agent runs, not from the agent itself.
const HOST_CAUSES = new Set(["sleep", "lid_closed", "restart", "crash", "session_end", "network"]);

function parseCsv(text) {
  const lines = text.split(/\r?\n/).filter((l) => l.trim() !== "");
  const head = lines.shift().split(",").map((h) => h.trim());
  const need = ["time", "job", "status", "cause", "lost_min"];
  for (const n of need) if (!head.includes(n)) throw new Error(`missing column: ${n}`);
  return lines.map((line, i) => {
    const cells = line.split(",").map((c) => c.trim());
    const row = Object.fromEntries(head.map((h, j) => [h, cells[j] ?? ""]));
    if (!["ran", "missed", "interrupted"].includes(row.status)) {
      throw new Error(`line ${i + 2}: status must be ran, missed or interrupted, got "${row.status}"`);
    }
    row.lost_min = Number(row.lost_min || 0);
    if (Number.isNaN(row.lost_min)) throw new Error(`line ${i + 2}: lost_min is not a number`);
    return row;
  });
}

function summarise(rows) {
  const total = rows.length;
  const ran = rows.filter((r) => r.status === "ran").length;
  const byCause = {};
  for (const r of rows) {
    if (r.status === "ran") continue;
    const c = (byCause[r.cause || "unknown"] ||= { missed: 0, interrupted: 0, lost: 0 });
    c[r.status] += 1;
    c.lost += r.lost_min;
  }
  const host = Object.entries(byCause).filter(([k]) => HOST_CAUSES.has(k));
  const hostFailures = host.reduce((n, [, v]) => n + v.missed + v.interrupted, 0);
  const hostLost = host.reduce((n, [, v]) => n + v.lost, 0);
  // Longest streak of runs that finished, in log order.
  let best = 0, cur = 0;
  for (const r of rows) { cur = r.status === "ran" ? cur + 1 : 0; best = Math.max(best, cur); }
  return {
    total, ran, byCause, hostFailures, hostLost,
    availability: total ? (100 * ran) / total : 0,
    availabilityWithHost: total ? (100 * (ran + hostFailures)) / total : 0,
    longestStreak: best,
  };
}

function render(s) {
  const out = [];
  out.push("| Cause | Missed | Interrupted | Minutes lost | Host cause |");
  out.push("|---|---|---|---|---|");
  for (const [k, v] of Object.entries(s.byCause).sort((a, b) => b[1].missed + b[1].interrupted - (a[1].missed + a[1].interrupted))) {
    out.push(`| ${k} | ${v.missed} | ${v.interrupted} | ${v.lost} | ${HOST_CAUSES.has(k) ? "yes" : "no"} |`);
  }
  out.push("");
  out.push(`Scheduled runs: ${s.total}`);
  out.push(`Finished runs: ${s.ran} (${s.availability.toFixed(1)}%)`);
  out.push(`Runs lost to the host: ${s.hostFailures}`);
  out.push(`Minutes of work lost to the host: ${s.hostLost}`);
  out.push(`Finished share if the host never failed: ${s.availabilityWithHost.toFixed(1)}%`);
  out.push(`Longest streak of finished runs: ${s.longestStreak}`);
  return out.join("\n");
}

function main(argv) {
  const file = argv[2];
  if (!file || file === "--help" || file === "-h") {
    console.log("usage: node gap-report.js RUNS.csv\ncolumns: time,job,status,cause,lost_min");
    return file ? 0 : 2;
  }
  try {
    console.log(render(summarise(parseCsv(fs.readFileSync(file, "utf8")))));
    return 0;
  } catch (e) {
    console.error(`error: ${e.message}`);
    return 2;
  }
}

if (require.main === module) process.exit(main(process.argv));
module.exports = { parseCsv, summarise, render, HOST_CAUSES };
