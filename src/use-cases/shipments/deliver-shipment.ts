import { Shipment } from "../../entities/shipment";
import { ShipmentsRepository } from "../../repositories/shipments-repository";
import { InvalidShipmentStatusError } from "../errors/invalid-shipment-status-error";
import { ResourceNotFoundError } from "../errors/resource-not-found-error";

interface DeliverShipmentUseCaseRequest {
    shipmentId: string,
}

interface DeliverShipmentUseCaseResponse {
    shipment: Shipment,
}

export class DeliverShipmentUseCase {
    constructor(private shipmentsRepo: ShipmentsRepository) { }

    async execute({ shipmentId }: DeliverShipmentUseCaseRequest): Promise<DeliverShipmentUseCaseResponse> {
        const shipment = await this.shipmentsRepo.findById(shipmentId);

        if (!shipment) {
            throw new ResourceNotFoundError();
        }

        if (shipment.status !== 'IN_TRANSIT') {
            throw new InvalidShipmentStatusError();
        }

        shipment.status = 'DELIVERED';
        await this.shipmentsRepo.save(shipment);

        return { shipment };
    }
}
