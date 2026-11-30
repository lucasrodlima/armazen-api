import { describe, it, beforeEach, expect } from "vitest"
import { InMemoryShipmentsRepository } from "../../repositories/in-memory/in-memory-shipments-repository";
import { DeliverShipmentUseCase } from "./deliver-shipment";
import { InvalidShipmentStatusError } from "../errors/invalid-shipment-status-error";

let shipmentsRepo: InMemoryShipmentsRepository;
let sut: DeliverShipmentUseCase;

describe('Deliver Shipment Use Case', () => {
    beforeEach(() => {
        shipmentsRepo = new InMemoryShipmentsRepository();
        sut = new DeliverShipmentUseCase(shipmentsRepo);
    });

    it('should be able to deliver a shipment correctly', async () => {
        const shipment = await shipmentsRepo.create({
            trackingCode: "000001",
            driverName: "Vivi",
            licensePlate: "ABC2026",
            origin: "Belem",
            destination: "Osaka",
            weightKg: 200,
            dockId: "dock-01",
            operatorId: "op-01",
            status: "IN_TRANSIT",
        });

        await sut.execute({ shipmentId: shipment.id });

        expect(shipment.status).toEqual('DELIVERED');
    });

    it('should not be able to deliver shipment still pending', async () => {
        const shipment = await shipmentsRepo.create({
            trackingCode: "000001",
            driverName: "Vivi",
            licensePlate: "ABC2026",
            origin: "Belem",
            destination: "Osaka",
            weightKg: 200,
            dockId: "dock-01",
            operatorId: "op-01",
        });

        await expect(
            sut.execute({ shipmentId: shipment.id })
        ).rejects.toBeInstanceOf(InvalidShipmentStatusError);
    })
});
