import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { app } from "../../../app";
import { randomUUID } from "node:crypto";

describe("Create dock (E2E)", () => {
    beforeAll(async () => {
        await app.ready();
    });

    afterAll(async () => {
        await app.close();
    });

    it("should forbid OPERATOR from creating a dock (403)", async () => {
        const email = `operator_${randomUUID()}@armazen.com`;
        const password = "creative_password123";

        await app.inject({
            method: "POST",
            url: "/users",
            payload: {
                name: "Operator Test",
                email,
                password,
                role: "OPERATOR",
            },
        })

        const authResponse = await app.inject({
            method: "POST",
            url: "/sessions",
            payload: {
                email,
                password,
            },
        });

        const { token } = authResponse.json();

        const response = await app.inject({
            method: "POST",
            url: "/docks",
            headers: { Authorization: `Bearer ${token}` },
            payload: { code: `DOCK-${randomUUID().slice(0, 6)}` },
        });

        expect(response.statusCode).toBe(403);
    });

    it("should allow ADMIN to create dock", async () => {
        const email = `operator_${randomUUID()}@armazen.com`;
        const password = "creative_password123";

        await app.inject({
            method: "POST",
            url: "/users",
            payload: {
                name: "Admin Test",
                email,
                password,
                role: "ADMIN",
            },
        });

        const authResponse = await app.inject({
            method: "POST",
            url: "/sessions",
            payload: {
                email,
                password,
            },
        });

        const { token } = authResponse.json();

        const response = await app.inject({
            method: "POST",
            url: "/docks",
            headers: { Authorization: `Bearer ${token}` },
            payload: {
                code: `DOCK-${randomUUID().slice(0, 6)}`,
                description: 'Doca 2E2',
            },
        });

        expect(response.statusCode).toBe(201);
        expect(response.json().dock.status).toBe('AVAILABLE');
    });
})
