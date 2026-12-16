import JoinCode from '../models/JoinCode';
import OrganizationMembership from '@/modules/organizations/models/OrganizationMembership';
import TeamMembership from '@/modules/teams/models/TeamMembership';
import { joinCodeRoutes } from '@omni/contracts/join-code/routes';
import { JoinCode as JoinCodeShape } from '@omni/contracts/join-code/domain';
import { TeamRole } from '@omni/contracts/team/domain';
import { teamSeed } from '@/modules/teams/tests/TeamSeed';
import { userSeed } from '@/modules/user/tests/UserSeed';
import { useApp, useMembershipHook } from '@tests/harness';
import { request, expectError } from '@tests/request';
import { describe, expect, it, vi } from 'vitest';

describe('JoinCodeController', () => {
    const ctx = useApp();

    const codeFor = async (maxUses = 30, days = 14) => {
        const seed = await teamSeed.ownedTeam();
        const res = await request(ctx.app, joinCodeRoutes.create, {
            as: seed.user.id,
            body: { teamId: seed.team.id, maxUses, days }
        });

        return { ...seed, joinCode: res.json<{ data: JoinCodeShape }>().data };
    };

    it('mints a short code for a team, used by nobody yet', async () => {
        const { joinCode, team } = await codeFor();

        expect(joinCode).toMatchObject({ teamId: team.id, maxUses: 30, uses: 0, revokedAt: null });
        expect(joinCode.code).toMatch(/^[A-HJ-NP-Z2-9]{8}$/);
    });

    it('lets only the admins of a team mint or list codes', async () => {
        const seed = await teamSeed.ownedTeam();
        const member = await userSeed.user();
        await teamSeed.join(seed.team.id, member);

        expectError(await request(ctx.app, joinCodeRoutes.create, {
            as: member.id,
            body: { teamId: seed.team.id, maxUses: 5, days: 7 }
        }), 403, 'Team::Forbidden');
        expectError(await request(ctx.app, joinCodeRoutes.listForTeam, {
            as: member.id,
            query: { teamId: seed.team.id }
        }), 403, 'Team::Forbidden');
    });

    it('previews a code without a session', async () => {
        const { joinCode, team, organization } = await codeFor();

        const res = await request(ctx.app, joinCodeRoutes.preview, { params: { code: joinCode.code.toLowerCase() } });

        expect(res.data()).toMatchObject({ teamName: team.name, orgName: organization.name });
    });

    it('puts whoever redeems it into the team and its organization as a member, and counts the use', async () => {
        const { joinCode, team, organization } = await codeFor();
        const learner = await userSeed.user();

        const res = await request(ctx.app, joinCodeRoutes.redeem, { as: learner.id, params: { code: joinCode.code } });

        expect(res.data()).toEqual({ teamId: team.id, orgId: organization.id, role: TeamRole.Member });
        await expect(TeamMembership.findOneByOrFail({ teamId: team.id, userId: learner.id })).resolves.toMatchObject({ role: TeamRole.Member });
        await expect(OrganizationMembership.existsBy({ orgId: organization.id, userId: learner.id })).resolves.toBe(true);
        await expect(JoinCode.findOneByOrFail({ id: joinCode.id })).resolves.toMatchObject({ uses: 1 });
    });

    it('stops taking learners once every use is spent', async () => {
        const { joinCode } = await codeFor(1);
        const first = await userSeed.user();
        const second = await userSeed.user();
        await request(ctx.app, joinCodeRoutes.redeem, { as: first.id, params: { code: joinCode.code } });

        expectError(await request(ctx.app, joinCodeRoutes.redeem, { as: second.id, params: { code: joinCode.code } }), 410, 'JoinCode::UsedUp');
    });

    it('refuses a code past its expiry or revoked, and someone already in the team', async () => {
        const { joinCode, user } = await codeFor();
        const learner = await userSeed.user();

        expectError(await request(ctx.app, joinCodeRoutes.redeem, { as: user.id, params: { code: joinCode.code } }), 409, 'JoinCode::AlreadyAMember');

        await JoinCode.update({ id: joinCode.id }, { expiresAt: new Date(Date.now() - 1000) });
        expectError(await request(ctx.app, joinCodeRoutes.redeem, { as: learner.id, params: { code: joinCode.code } }), 410, 'JoinCode::Expired');

        await JoinCode.update({ id: joinCode.id }, { expiresAt: new Date(Date.now() + 60_000) });
        await request(ctx.app, joinCodeRoutes.revoke, { as: user.id, params: { joinCodeId: joinCode.id } });
        expectError(await request(ctx.app, joinCodeRoutes.redeem, { as: learner.id, params: { code: joinCode.code } }), 410, 'JoinCode::Revoked');
        await expect(JoinCode.findOneByOrFail({ id: joinCode.id })).resolves.toMatchObject({ uses: 0 });
    });

    it('answers 404 for a code that does not exist', async () => {
        const learner = await userSeed.user();

        expectError(await request(ctx.app, joinCodeRoutes.redeem, { as: learner.id, params: { code: 'NOPE2345' } }), 404, 'JoinCode::NotFound');
    });

    describe('with a membership hook', () => {
        useMembershipHook();

        it('spends no use and joins no one when the organization has no seat left', async () => {
            const fetch = vi.spyOn(globalThis, 'fetch');
            fetch.mockImplementation(async () => Response.json({ allowed: false }));
            const { joinCode, team, organization } = await codeFor();
            const learner = await userSeed.user();

            expectError(await request(ctx.app, joinCodeRoutes.redeem, { as: learner.id, params: { code: joinCode.code } }), 409, 'JoinCode::SeatsExhausted');
            await expect(TeamMembership.existsBy({ teamId: team.id, userId: learner.id })).resolves.toBe(false);
            await expect(OrganizationMembership.existsBy({ orgId: organization.id, userId: learner.id })).resolves.toBe(false);
            await expect(JoinCode.findOneByOrFail({ id: joinCode.id })).resolves.toMatchObject({ uses: 0 });
        });
    });
});
