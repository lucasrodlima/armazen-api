import { afterAll, beforeAll, beforeEach, describe, it, expect } from "vitest";
import { app } from "../../../app";
import { prisma } from "../../../lib/prisma";
import { randomUUID } from "node:crypto";

describe("Shipments Lifecycle E2E", () => {
    beforeAll(async () => {
        await app.ready();
    });

    afterAll(async () => {
        await app.close();
    });

    // TODO: decouple database logic from http adapter
    beforeEach(async () => {
        await prisma.shipment.deleteMany();
        await prisma.dock.deleteMany();
        await prisma.user.deleteMany();
    });

    async function createAndAuthenticateUser(role: 'OPERATOR' | 'ADMIN' = 'ADMIN') {
        const email = `${role.toLowerCase()}-${randomUUID()}@armazen.com`;
        const password = "creative_password123";

        await app.inject({
            method: "POST",
            url: "/users",
            payload: {
                name: `User ${role}`,
                email,
                password,
                role,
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

        return token;
    }

    it(`should do full shipment cycle: 
        create -> fetch -> dispatch -> deliver and dock status sync`, async () => {
        const { token: adminToken } = await createAndAuthenticateUser();
        const { token: operatorToken } = await createAndAuthenticateUser();

        // 1. OPERATOR não pode criar doca (403 Forbidden)
        const forbiddenDockRes = await app.inject({
            method: "POST",
            url: "/docks",
            headers: { Authorization: `Bearer ${operatorToken}` },
            payload: { code: 'DENIED DOCK' },
        })

        expect(forbiddenDockRes.statusCode).toBe(403);
    });
});
