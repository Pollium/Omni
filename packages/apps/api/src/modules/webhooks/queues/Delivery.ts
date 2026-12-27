import Signature from '../services/Signature';
import BaseQueue from '@pollium/readable/queues/BaseQueue';
import { redisOptions } from '@pollium/readable/app/redis';
import { SIGNATURE_HEADER } from '@omni/contracts/webhooks/domain';
import { WebhookError } from '../contracts/domain/errors';
import { DeliveryJob } from '../contracts/domain/delivery';
import { config } from '@/shared/config';
import { Job, JobsOptions, JobType, Queue } from 'bullmq';

export default class DeliveryQueue extends BaseQueue<DeliveryJob>{
    readonly name = 'webhook-delivery';
    #signature = new Signature();
    #reader: Queue<DeliveryJob> | null = null;

    protected readonly jobOptions: JobsOptions = {
        attempts: config.webhooks.attempts,
        backoff: {
            type: 'exponential',
            delay: config.webhooks.backoffMs
        },
        removeOnComplete: { count: config.webhooks.keepDelivered }
    };

    jobs(states: JobType[], limit: number): Promise<Job<DeliveryJob>[]>{
        return this.#queue().getJobs(states, 0, limit - 1);
    }

    count(...states: JobType[]): Promise<number>{
        return this.#queue().getJobCountByTypes(...states);
    }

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

    #queue(): Queue<DeliveryJob>{
        this.#reader ??= new Queue<DeliveryJob>(this.name, { connection: redisOptions() });

        return this.#reader;
    }
}
