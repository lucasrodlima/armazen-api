import { PrismaDocksRepository } from "../../repositories/prisma/prisma-docks-repository";
import { PrismaShipmentsRepository } from "../../repositories/prisma/prisma-shipments-repository";
import { CancelShipmentUseCase } from "../shipments/cancel-shipment";

export function makeCancelShipmentUseCase(): CancelShipmentUseCase {
    const shipmentsRepo = new PrismaShipmentsRepository();
    const docksRepo = new PrismaDocksRepository();
    const cancelShipmentUseCase = new CancelShipmentUseCase(shipmentsRepo, docksRepo);

    return cancelShipmentUseCase;
}
