import { defineErrors } from '@pollium/readable-contracts/errors';
import { WebhookErrors } from '@omni/contracts/webhooks/errors';

export const WebhookError = defineErrors(WebhookErrors);
