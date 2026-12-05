import Signature from '../services/Signature';
import BaseQueue from '@readable/queues/BaseQueue';
import { SIGNATURE_HEADER } from '@omni/contracts/webhooks/domain';
import { WebhookError } from '../contracts/domain/errors';
import { DeliveryJob } from '../contracts/domain/delivery';
import { config } from '@/shared/config';
import { JobsOptions } from 'bullmq';

export default class DeliveryQueue extends BaseQueue<DeliveryJob>{
    readonly name = 'webhook-delivery';
    #signature = new Signature();

    protected readonly jobOptions: JobsOptions = {
        attempts: config.webhooks.attempts,
        backoff: {
            type: 'exponential',
            delay: config.webhooks.backoffMs
        },
        removeOnComplete: { count: config.webhooks.keepDelivered }
    };

    receiver(url: string | undefined): string{
        return url ?? config.webhooks.urls[0];
    }

    async process({ url, ...delivery }: DeliveryJob){
        const body = JSON.stringify(delivery);
        const response = await fetch(this.receiver(url), {
            method: 'POST',
            headers: {
                'content-type': 'application/json',
                [SIGNATURE_HEADER]: this.#signature.header(body)
            },
            body,
            signal: AbortSignal.timeout(config.webhooks.timeoutMs)
        });

        if(!response.ok) throw WebhookError.Refused(String(response.status));
    }
}
