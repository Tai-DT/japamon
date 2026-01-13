import { Injectable, Logger } from '@nestjs/common';
// eslint-disable-next-line @typescript-eslint/no-var-requires
const PayOS = require('@payos/node').PayOS;

@Injectable()
export class PayOSService {
    private readonly logger = new Logger(PayOSService.name);
    private payOS: any;

    constructor() {
        this.payOS = new PayOS(
            process.env.PAYOS_CLIENT_ID || 'your-client-id',
            process.env.PAYOS_API_KEY || 'your-api-key',
            process.env.PAYOS_CHECKSUM_KEY || 'your-checksum-key',
        );
    }

    async createPaymentLink(body: {
        orderCode: number;
        amount: number;
        description: string;
        cancelUrl: string;
        returnUrl: string;
        items?: { name: string; quantity: number; price: number }[];
    }) {
        try {
            const paymentLink = await this.payOS.createPaymentLink(body);
            return paymentLink;
        } catch (error) {
            this.logger.error('Error creating PayOS payment link:', error);
            throw error;
        }
    }

    async getPaymentLinkInformation(orderId: number) {
        try {
            return await this.payOS.getPaymentLinkInformation(orderId);
        } catch (error) {
            this.logger.error(`Error fetching payment info for order ${orderId}:`, error);
            throw error;
        }
    }

    verifyPaymentWebhookData(webhookData: any) {
        try {
            return this.payOS.verifyPaymentWebhookData(webhookData);
        } catch (error) {
            this.logger.error('Error verifying webhook data:', error);
            throw error;
        }
    }
}
