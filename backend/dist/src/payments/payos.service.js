"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var PayOSService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PayOSService = void 0;
const common_1 = require("@nestjs/common");
const PayOS = require('@payos/node').PayOS;
let PayOSService = PayOSService_1 = class PayOSService {
    logger = new common_1.Logger(PayOSService_1.name);
    payOS;
    constructor() {
        this.payOS = new PayOS(process.env.PAYOS_CLIENT_ID || 'your-client-id', process.env.PAYOS_API_KEY || 'your-api-key', process.env.PAYOS_CHECKSUM_KEY || 'your-checksum-key');
    }
    async createPaymentLink(body) {
        try {
            const paymentLink = await this.payOS.createPaymentLink(body);
            return paymentLink;
        }
        catch (error) {
            this.logger.error('Error creating PayOS payment link:', error);
            throw error;
        }
    }
    async getPaymentLinkInformation(orderId) {
        try {
            return await this.payOS.getPaymentLinkInformation(orderId);
        }
        catch (error) {
            this.logger.error(`Error fetching payment info for order ${orderId}:`, error);
            throw error;
        }
    }
    verifyPaymentWebhookData(webhookData) {
        try {
            return this.payOS.verifyPaymentWebhookData(webhookData);
        }
        catch (error) {
            this.logger.error('Error verifying webhook data:', error);
            throw error;
        }
    }
};
exports.PayOSService = PayOSService;
exports.PayOSService = PayOSService = PayOSService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], PayOSService);
//# sourceMappingURL=payos.service.js.map