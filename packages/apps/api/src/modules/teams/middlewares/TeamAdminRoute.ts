import TeamMembershipService from '../services/TeamMembership';
import { ParamGuardRoute } from '@pollium/readable/auth/guards';

export const assertTeamAdmin = (teamId: string, userId: string) =>
    new TeamMembershipService().assertAdmin(teamId, userId);

export const TeamAdminRoute = ParamGuardRoute('teamId', assertTeamAdmin);
