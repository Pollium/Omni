import BaseQueue from '@pollium/readable/queues/BaseQueue';
import DeliveryQueue from '../queues/Delivery';
import Webhooks from '../services/Webhooks';
import { SIGNATURE_HEADER, WebhookDelivery } from '@omni/contracts/webhooks/domain';
import { OTHER_WEBHOOK_URL, WEBHOOK_URL, enqueued, expectSigned, useWebhooks } from '@tests/harness';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const DELIVERY: WebhookDelivery = {
    id: '0193a5d2-7c4e-7000-8000-000000000001',
    type: 'user.removed',
    payload: { userId: '0193a5d2-7c4e-7000-8000-000000000002' },
    occurredAt: '2026-11-23T12:00:00.000Z'
};

describe('DeliveryQueue', () => {
    const fetch = vi.fn<typeof globalThis.fetch>();
    const queue = new DeliveryQueue();

    useWebhooks();

    beforeEach(() => {
        vi.stubGlobal('fetch', fetch);
    });

    afterEach(() => {
        vi.unstubAllGlobals();
        fetch.mockReset();
    });

    const sent = () => fetch.mock.calls.map(([url, init = {}]) => ({
        url,
        body: init.body,
        signature: (init.headers as Record<string, string>)[SIGNATURE_HEADER]
    }));

    it('posts the delivery as JSON to the receiver, signed with the service key', async () => {
        fetch.mockResolvedValue(new Response(null, { status: 204 }));

        await queue.process({ ...DELIVERY, url: WEBHOOK_URL });

        const [url, init] = fetch.mock.calls[0];
        const headers = init!.headers as Record<string, string>;
        expect(url).toBe(WEBHOOK_URL);
        expect(init).toMatchObject({
            method: 'POST',
            body: JSON.stringify(DELIVERY)
        });

        expect(headers['content-type']).toBe('application/json');
        expectSigned(headers[SIGNATURE_HEADER], JSON.stringify(DELIVERY));
    });

    it('fails a delivery the receiver did not take so the queue retries it', async () => {
        fetch.mockResolvedValue(new Response('busy', { status: 503 }));

        await expect(queue.process({ ...DELIVERY, url: WEBHOOK_URL })).rejects.toThrow('Webhook::Refused:503');
    });

    describe('with several webhook receivers', () => {
        const webhooks = new Webhooks();

        useWebhooks([WEBHOOK_URL, OTHER_WEBHOOK_URL]);

        const published = async () => {
            vi.mocked(BaseQueue.prototype.add).mockClear();
            await webhooks.publish('user.removed', { userId: 'user-1' });

            return enqueued(DeliveryQueue);
        };

        it('posts every receiver the same delivery, each signed with the service key', async () => {
            fetch.mockResolvedValue(new Response(null, { status: 204 }));
            const jobs = await published();

            for(const job of jobs) await queue.process(job);

            const [{ id, occurredAt }] = jobs;
            const body = JSON.stringify({ id, type: 'user.removed', payload: { userId: 'user-1' }, occurredAt });
            expect(sent().map(({ url, body }) => ({ url, body }))).toEqual([
                { url: WEBHOOK_URL, body },
                { url: OTHER_WEBHOOK_URL, body }
            ]);
            for(const { signature } of sent()) expectSigned(signature, body);
        });

        it('fails only the job of the receiver that refused, and retrying it posts to that receiver alone', async () => {
            fetch.mockImplementation(async (url) => new Response(null, { status: url === WEBHOOK_URL ? 503 : 204 }));
            const [refused, taken] = await published();

            await expect(queue.process(refused)).rejects.toThrow('Webhook::Refused:503');
            await expect(queue.process(taken)).resolves.toBeUndefined();
            await expect(queue.process(refused)).rejects.toThrow('Webhook::Refused:503');

            expect(sent().map(({ url }) => url)).toEqual([WEBHOOK_URL, OTHER_WEBHOOK_URL, WEBHOOK_URL]);
        });

        it('posts a job queued without a receiver, as the queue held them before, to the first receiver alone', async () => {
            fetch.mockResolvedValue(new Response(null, { status: 204 }));

            await queue.process(DELIVERY);

            expect(sent().map(({ url, body }) => ({ url, body }))).toEqual([{ url: WEBHOOK_URL, body: JSON.stringify(DELIVERY) }]);
        });
    });
});
