import TeamMembershipService from '../services/TeamMembership';
import { ParamGuardRoute } from '@pollium/readable/auth/guards';

export const TeamMemberRoute = ParamGuardRoute('teamId', (teamId, userId) =>
    new TeamMembershipService().assertMember(teamId, userId));
