"use strict";
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");
const { parseCsv, summarise } = require("../gap-report.js");

const sample = fs.readFileSync(path.join(__dirname, "..", "examples", "agent-runs.csv"), "utf8");

test("counts runs and host failures in the sample log", () => {
  const s = summarise(parseCsv(sample));
  assert.strictEqual(s.total, 16);
  assert.strictEqual(s.ran, 7);
  assert.strictEqual(s.hostFailures, 8);
  assert.strictEqual(s.hostLost, 235);
});

test("a model error is not counted as a host cause", () => {
  const s = summarise(parseCsv("time,job,status,cause,lost_min\n2026-11-01 02:00,A,interrupted,model_error,30\n"));
  assert.strictEqual(s.hostFailures, 0);
  assert.strictEqual(s.byCause.model_error.lost, 30);
});

test("rejects a bad status", () => {
  assert.throws(() => parseCsv("time,job,status,cause,lost_min\nx,A,done,,0\n"), /status must be/);
});

test("rejects a missing column", () => {
  assert.throws(() => parseCsv("time,job,status\nx,A,ran\n"), /missing column/);
});
