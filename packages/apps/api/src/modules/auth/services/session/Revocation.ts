import Webhooks from '@/modules/webhooks/services/Webhooks';
import { sessionCutoffs } from '@pollium/readable/auth/sessions';

export default class SessionRevocation{
    #webhooks = new Webhooks();

    async revoke(userId: string){
        const cutoff = Math.floor(Date.now() / 1000);
        await sessionCutoffs.cut(userId, cutoff);
        await this.#webhooks.publish('session.revoked', {
            userId,
            cutoff
        });
    }
}
