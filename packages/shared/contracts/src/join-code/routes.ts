import { get, post, del } from '../shared/routing';
import { AcceptedInvitation } from '../invitation/domain';
import { JoinCode, JoinCodePreview } from './domain';
import { CreateJoinCodeInput } from './http';

export const joinCodeRoutes = {
    listForTeam: get<JoinCode[]>('/join-codes'),
    create: post<CreateJoinCodeInput, JoinCode>('/join-codes'),
    preview: get<JoinCodePreview>('/join-codes/:code'),
    redeem: post<never, AcceptedInvitation>('/join-codes/:code/redeem'),
    revoke: del('/join-codes/:joinCodeId')
};
