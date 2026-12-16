import JoinCode from '../models/JoinCode';
import Organization from '@/modules/organizations/models/Organization';
import MembershipService from '@/modules/organizations/services/Membership';
import Team from '@/modules/teams/models/Team';
import TeamMembershipService from '@/modules/teams/services/TeamMembership';
import User from '@/modules/user/models/User';
import MembershipHook from '@/modules/webhooks/services/MembershipHook';
import { findOrThrow } from '@readable/utils/models/find-or-throw';
import { AcceptedInvitation } from '@omni/contracts/invitation/domain';
import { JoinCodePreview } from '@omni/contracts/join-code/domain';
import { CreateJoinCodeInput } from '@omni/contracts/join-code/http';
import { OrganizationRole } from '@omni/contracts/organization/domain';
import { TeamRole } from '@omni/contracts/team/domain';
import { JoinCodeError } from '../contracts/domain/errors';
import { assertTeamAdmin } from '@/modules/teams/middlewares/TeamAdminRoute';
import { randomInt } from 'node:crypto';
import { IsNull, MoreThan } from 'typeorm';

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const CODE_LENGTH = 8;
const DAY_MS = 24 * 60 * 60 * 1000;

const freshCode = (): string => Array.from({ length: CODE_LENGTH }, () => ALPHABET[randomInt(ALPHABET.length)]).join('');

export default class JoinCodeService{
    #orgMemberships = new MembershipService();
    #teamMemberships = new TeamMembershipService();
    #membershipHook = new MembershipHook();

    async listForTeam(userId: string, teamId: string): Promise<JoinCode[]>{
        await assertTeamAdmin(teamId, userId);

        return JoinCode.find({ where: { teamId, revokedAt: IsNull() }, order: { id: 'DESC' } });
    }

    async create(userId: string, input: CreateJoinCodeInput): Promise<JoinCode>{
        await assertTeamAdmin(input.teamId, userId);
        const team = await findOrThrow(Team, { id: input.teamId }, JoinCodeError.NotFound);

        return JoinCode.create({
            orgId: team.orgId,
            teamId: team.id,
            code: freshCode(),
            maxUses: input.maxUses,
            uses: 0,
            expiresAt: new Date(Date.now() + input.days * DAY_MS),
            revokedAt: null,
            createdBy: userId
        }).save();
    }

    async preview(code: string): Promise<JoinCodePreview>{
        const joinCode = await this.#usable(code);
        const team = await findOrThrow(Team, { id: joinCode.teamId }, JoinCodeError.NotFound);
        const organization = await findOrThrow(Organization, { id: joinCode.orgId }, JoinCodeError.NotFound);

        return {
            teamName: team.name,
            orgName: organization.name,
            expiresAt: joinCode.expiresAt.toISOString()
        };
    }

    async redeem(code: string, userId: string): Promise<AcceptedInvitation>{
        const joinCode = await this.#usable(code);
        const user = await findOrThrow(User, { id: userId }, JoinCodeError.NotFound);
        if(await this.#teamMemberships.isMember(joinCode.teamId, userId)) throw JoinCodeError.AlreadyAMember();

        const isInOrg = await this.#orgMemberships.isMember(joinCode.orgId, userId);
        if(!isInOrg && !await this.#membershipHook.allows({ orgId: joinCode.orgId, email: user.email })){
            throw JoinCodeError.SeatsExhausted();
        }

        await this.#take(joinCode);
        if(!isInOrg) await this.#orgMemberships.enroll(joinCode.orgId, userId, OrganizationRole.Member);
        await this.#teamMemberships.join(joinCode.teamId, userId, TeamRole.Member);

        return {
            teamId: joinCode.teamId,
            orgId: joinCode.orgId,
            role: TeamRole.Member
        };
    }

    async revoke(userId: string, joinCodeId: string){
        const joinCode = await findOrThrow(JoinCode, { id: joinCodeId }, JoinCodeError.NotFound);
        await assertTeamAdmin(joinCode.teamId, userId);

        joinCode.revokedAt = new Date();
        await joinCode.save();
    }

    async #take(joinCode: JoinCode){
        const taken = await JoinCode.createQueryBuilder()
            .update()
            .set({ uses: () => '"uses" + 1' })
            .where({ id: joinCode.id, revokedAt: IsNull(), expiresAt: MoreThan(new Date()) })
            .andWhere('"uses" < "maxUses"')
            .execute();

        if(taken.affected === 0) throw JoinCodeError.UsedUp();
    }

    async #usable(code: string): Promise<JoinCode>{
        const joinCode = await findOrThrow(JoinCode, { code: code.trim().toUpperCase() }, JoinCodeError.NotFound);

        if(joinCode.revokedAt !== null) throw JoinCodeError.Revoked();
        if(joinCode.expiresAt < new Date()) throw JoinCodeError.Expired();
        if(joinCode.uses >= joinCode.maxUses) throw JoinCodeError.UsedUp();

        return joinCode;
    }
}
