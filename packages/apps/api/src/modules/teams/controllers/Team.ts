import TeamService from '../services/Team';
import { AuthenticatedController } from '@pollium/readable/auth/guards';
import { CurrentUser } from '@pollium/readable/auth/params';
import { Controller, Route, Status } from '@pollium/readable/http/Controller';
import { Body, IdParam } from '@pollium/readable/http/params';
import { Middleware } from '@pollium/readable/http/middleware';
import { CreateTeamInput, UpdateTeamInput } from '@omni/contracts/team/http';
import { teamRoutes } from '@omni/contracts/team/routes';
import { TeamAdminRoute } from '../middlewares/TeamAdminRoute';
import { TeamMemberRoute } from '../middlewares/TeamMemberRoute';

@Controller('')
export default class TeamController extends AuthenticatedController{
    #service = new TeamService();

    @Route(teamRoutes.mine)
    listMine(@CurrentUser() userId: string){
        return this.#service.listForUser(userId);
    }

    @Route(teamRoutes.create)
    @Status(201)
    create(@CurrentUser() userId: string, @Body() body: CreateTeamInput){
        return this.#service.create(userId, body);
    }

    @Route(teamRoutes.get)
    @Middleware(TeamMemberRoute)
    get(@IdParam('teamId') teamId: string){
        return this.#service.get(teamId);
    }

    @Route(teamRoutes.update)
    @Middleware(TeamAdminRoute)
    update(@IdParam('teamId') teamId: string, @Body() body: UpdateTeamInput){
        return this.#service.update(teamId, body);
    }

    @Route(teamRoutes.remove)
    @Middleware(TeamAdminRoute)
    remove(@CurrentUser() userId: string, @IdParam('teamId') teamId: string){
        return this.#service.remove(userId, teamId);
    }
}
