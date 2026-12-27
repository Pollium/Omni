import OrganizationMembership from '../models/OrganizationMembership';
import { ParamGuardRoute } from '@pollium/readable/auth/guards';
import { findOrThrow } from '@pollium/readable/database/queries';
import { OrganizationError } from '../contracts/domain/errors';

export const OrganizationMemberRoute = ParamGuardRoute('orgId', (orgId, userId) =>
    findOrThrow(OrganizationMembership, { orgId, userId }, OrganizationError.NotAMember));
