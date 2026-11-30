import { Shipment } from "../../entities/shipment";
import { DocksRepository } from "../../repositories/docks-repository";
import { ShipmentsRepository } from "../../repositories/shipments-repository";
import { InvalidShipmentStatusError } from "../errors/invalid-shipment-status-error";
import { ResourceNotFoundError } from "../errors/resource-not-found-error";

interface CancelShipmentUseCaseRequest {
    shipmentId: string;
}

interface CancelShipmentUseCaseResponse {
    shipment: Shipment;
}

export class CancelShipmentUseCase {
    constructor(
        private shipmentsRepo: ShipmentsRepository,
        private docksRepo: DocksRepository,
    ) { }

    async execute({ shipmentId }: CancelShipmentUseCaseRequest): Promise<CancelShipmentUseCaseResponse> {
        const shipment = await this.shipmentsRepo.findById(shipmentId);

        if (!shipment) {
            throw new ResourceNotFoundError();
        }

        if (shipment.status === 'DELIVERED' || shipment.status === 'CANCELED') {
            throw new InvalidShipmentStatusError();
        }

        if (shipment.status === 'PENDING' && shipment.dockId) {
            await this.docksRepo.updateStatus(shipment.dockId, 'AVAILABLE');
        }

        shipment.status = 'CANCELED';

        await this.shipmentsRepo.save(shipment);

        return { shipment };
    }
}
