import multipart from '@fastify/multipart';
import Application from '@pollium/readable/app/Application';
import { createDataSource } from '@pollium/readable/database/data-source';
import { discoverFrom } from '@pollium/readable/app/discovery';
import { RuntimeError } from '@pollium/readable/app/errors';
import { ensureDefaultOrganization } from '@/modules/organizations/services/DefaultOrganization';
import { config } from '@/shared/config';

const createApp = () => new Application({
    port: config.port,
    corsOrigins: [...config.corsOrigins],
    log: config.log,
    discover: () => discoverFrom(import.meta.url, (url) => import(url)),
    createDataSource: (entities) => createDataSource(config.database, entities),
    mapError: (error) => new RuntimeError(error instanceof Error ? error.message : 'Internal Server Error', 500),
    plugins: async (app) => {
        app.addHook('onRequest', async (req, reply) => {
            if(req.is404) return reply.status(404).send({ message: `Route ${req.method}:${req.url} not found`, error: 'Not Found', statusCode: 404 });
        });
        await app.register(multipart, { limits: { fileSize: config.avatar.maxBytes } });
    },
    afterDatabase: async () => {
        await ensureDefaultOrganization();
    }
});

export default createApp;
