import { defineErrors } from '@pollium/readable-contracts/errors';
import { InvitationErrors } from '@omni/contracts/invitation/errors';

export const InvitationError = defineErrors(InvitationErrors);
