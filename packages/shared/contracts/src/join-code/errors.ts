import { ErrorCode, ErrorTable } from '../shared/errors';

export const JoinCodeErrors = {
    domain: 'JoinCode',
    causes: {
        NotFound: 404,
        Expired: 410,
        Revoked: 410,
        UsedUp: 410,
        AlreadyAMember: 409,
        SeatsExhausted: 409
    }
} as const satisfies ErrorTable;

export type JoinCodeErrorCode = ErrorCode<typeof JoinCodeErrors>;
