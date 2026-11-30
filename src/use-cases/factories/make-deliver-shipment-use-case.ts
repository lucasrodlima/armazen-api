import { PrismaShipmentsRepository } from "../../repositories/prisma/prisma-shipments-repository";
import { DeliverShipmentUseCase } from "../shipments/deliver-shipment";

export function makeDeliverShipmentUseCase(): DeliverShipmentUseCase {
    const shipmentsRepo = new PrismaShipmentsRepository();
    const deliverShipmentUseCase = new DeliverShipmentUseCase(shipmentsRepo);

    return deliverShipmentUseCase;
}
