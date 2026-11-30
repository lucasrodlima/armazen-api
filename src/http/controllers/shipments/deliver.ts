import { FastifyRequest, FastifyReply } from "fastify";
import { z } from "zod";
import { makeDeliverShipmentUseCase } from "../../../use-cases/factories/make-deliver-shipment-use-case";
import { ResourceNotFoundError } from "../../../use-cases/errors/resource-not-found-error";
import { InvalidShipmentStatusError } from "../../../use-cases/errors/invalid-shipment-status-error";

export async function deliver(req: FastifyRequest, rep: FastifyReply) {
    const deliverShipmentBodySchema = z.object({
        id: z.string().uuid(),
    })

    const { id: shipmentId } = deliverShipmentBodySchema.parse(req.params);

    try {
        const deliverShipmentUseCase = makeDeliverShipmentUseCase()

        const { shipment } = await deliverShipmentUseCase.execute({ shipmentId });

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

