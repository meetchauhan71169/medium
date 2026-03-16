import request from "supertest";
import { describe, expect, it } from "vitest";
import app from "./app.js";

describe("Health and readiness routes", () => {
  it("returns service liveness", async () => {
    const response = await request(app).get("/livez");

    expect(response.statusCode).toBe(200);
    expect(response.body?.success).toBe(true);
  });

  it("returns readiness payload", async () => {
    const response = await request(app).get("/readyz");

    expect([200, 503]).toContain(response.statusCode);
    expect(response.body?.data).toBeDefined();
    expect(response.body?.data?.dependencies).toBeDefined();
  });
});
