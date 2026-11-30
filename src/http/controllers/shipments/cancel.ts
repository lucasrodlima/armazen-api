import { FastifyRequest, FastifyReply } from "fastify";
import { z } from "zod";
import { makeDeliverShipmentUseCase } from "../../../use-cases/factories/make-deliver-shipment-use-case";
import { ResourceNotFoundError } from "../../../use-cases/errors/resource-not-found-error";
import { InvalidShipmentStatusError } from "../../../use-cases/errors/invalid-shipment-status-error";
import { makeCancelShipmentUseCase } from "../../../use-cases/factories/make-cancel-shipment-use-case";

export async function cancel(req: FastifyRequest, rep: FastifyReply) {
    const cancelShipmentBodySchema = z.object({
        id: z.string().uuid(),
    })

    const { id: shipmentId } = cancelShipmentBodySchema.parse(req.params);

    try {
        const cancelShipmentUseCase = makeCancelShipmentUseCase();

        const shipment = await cancelShipmentUseCase.execute({ shipmentId });

        return rep.status(200).send({ shipment });

    } catch (err) {
        if (err instanceof ResourceNotFoundError) {
            return rep.status(404).send({ message: err.message });
        }

        if (err instanceof InvalidShipmentStatusError) {
            return rep.status(409).send({ message: err.message });
        }

        throw err;
    }
}
