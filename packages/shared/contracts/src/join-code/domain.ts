import { BaseEntity } from '../shared/base';

export interface JoinCode extends BaseEntity{
    orgId: string;
    teamId: string;
    code: string;
    maxUses: number;
    uses: number;
    expiresAt: string;
    revokedAt: string | null;
    createdBy: string | null;
}

export interface JoinCodePreview{
    teamName: string;
    orgName: string;
    expiresAt: string;
}
