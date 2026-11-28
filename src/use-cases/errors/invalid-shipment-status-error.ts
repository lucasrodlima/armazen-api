export class InvalidShipmentStatusError extends Error {
    constructor() {
        super("Invalid shipment status transition.");
    }
}
