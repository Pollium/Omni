import { WebhookDelivery } from '@omni/contracts/webhooks/domain';

export type DeliveryJob = WebhookDelivery & {
    url?: string;
};
