import { afterEach, describe, expect, it, vi } from 'vitest';

const boot = async (webhookUrl: string) => {
    vi.stubEnv('WEBHOOK_URL', webhookUrl);
    vi.resetModules();

    return (await import('@/shared/config')).config;
};

describe('config', () => {
    afterEach(() => {
        vi.unstubAllEnvs();
    });

    it('reads one webhook receiver from WEBHOOK_URL', async () => {
        expect((await boot('https://hooks.example.test/omni')).webhooks.urls).toEqual(['https://hooks.example.test/omni']);
    });

    it('reads several webhook receivers separated by commas, trimmed, skipping empty entries', async () => {
        const config = await boot(' https://hooks.example.test/omni , ,http://localhost:4300/iam/webhooks,');

        expect(config.webhooks.urls).toEqual(['https://hooks.example.test/omni', 'http://localhost:4300/iam/webhooks']);
    });

    it.each(['', ' ', ' , ,'])('reads no webhook receiver from %j', async (webhookUrl) => {
        expect((await boot(webhookUrl)).webhooks.urls).toEqual([]);
    });

    it.each([
        'https://hooks.example.test/omni,hooks.example.test/other',
        'https://hooks.example.test/omni https://other.example.test/omni',
        'ftp://hooks.example.test/omni',
        'not a url'
    ])('refuses to boot on a WEBHOOK_URL entry that is not an http or https URL: %j', async (webhookUrl) => {
        await expect(boot(webhookUrl)).rejects.toThrow('Config::InvalidEnv:WEBHOOK_URL');
    });
});
