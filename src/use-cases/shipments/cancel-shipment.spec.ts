import { beforeEach, describe, expect, it } from "vitest";
import { ShipmentsRepository } from "../../repositories/shipments-repository";
import { CancelShipmentUseCase } from "./cancel-shipment";
import { InMemoryShipmentsRepository } from "../../repositories/in-memory/in-memory-shipments-repository";
import { DocksRepository } from "../../repositories/docks-repository";
import { InMemoryDocksRepository } from "../../repositories/in-memory/in-memory-docks-repository";
import { InvalidShipmentStatusError } from "../errors/invalid-shipment-status-error";

let shipmentsRepo: ShipmentsRepository;
let docksRepo: DocksRepository;
let sut: CancelShipmentUseCase;

describe('Cancel Shipment Use Case', () => {
    beforeEach(() => {
        shipmentsRepo = new InMemoryShipmentsRepository();
        docksRepo = new InMemoryDocksRepository();
        sut = new CancelShipmentUseCase(shipmentsRepo, docksRepo);
    });

    it('should cancel a shipment correctly', async () => {
        const dock = await docksRepo.create({
            code: 'DOCA-01',
            description: 'Doca principal de carga seca',
        });

        const shipment = await shipmentsRepo.create({
            trackingCode: "000001",
            driverName: "Vivi",
            licensePlate: "ABC2026",
            origin: "Belem",
            destination: "Osaka",
            weightKg: 200,
            dockId: dock.id,
            operatorId: "op-01",
        });

        await sut.execute({ shipmentId: shipment.id });

        expect(shipment.status).toEqual('CANCELED');
        expect(dock.status).toEqual('AVAILABLE');
    });

    it("shouldn't cancel already delivered or canceled shipment", async () => {
        const shipment1 = await shipmentsRepo.create({
            trackingCode: "000001",
            driverName: "Vivi",
            licensePlate: "ABC2026",
            origin: "Belem",
            destination: "Osaka",
            weightKg: 200,
            dockId: "dock-1",
            operatorId: "op-01",
            status: "DELIVERED",
        });

        const shipment2 = await shipmentsRepo.create({
            trackingCode: "000002",
            driverName: "Bob",
            licensePlate: "JOR4000",
            origin: "Berningham",
            destination: "Shangzhen",
            weightKg: 50,
            dockId: "dock-2",
            operatorId: "op-02",
            status: "CANCELED",
        });

        await expect(sut.execute(
            { shipmentId: shipment1.id })
        ).rejects.toBeInstanceOf(InvalidShipmentStatusError);

        await expect(sut.execute(
            { shipmentId: shipment2.id })
        ).rejects.toBeInstanceOf(InvalidShipmentStatusError);
    })
})
