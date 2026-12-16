import JoinCodeService from '../services/JoinCode';
import BaseController from '@readable/controllers/BaseController';
import { AuthenticatedRoute } from '@readable/auth/AuthenticatedRoute';
import { CurrentUser } from '@readable/auth/CurrentUser';
import { Controller } from '@readable/decorators/controllers/Controller';
import { Body, IdParam, IdQuery, Param } from '@readable/decorators/controllers/RequestParams';
import { Route } from '@readable/decorators/controllers/Route';
import { Status } from '@readable/decorators/controllers/Status';
import { Middleware } from '@readable/decorators/middleware/Middleware';
import { CreateJoinCodeInput } from '@omni/contracts/join-code/http';
import { joinCodeRoutes } from '@omni/contracts/join-code/routes';

@Controller('')
export default class JoinCodeController extends BaseController{
    #service = new JoinCodeService();

    @Route(joinCodeRoutes.preview)
    preview(@Param('code') code: string){
        return this.#service.preview(code);
    }

    @Route(joinCodeRoutes.listForTeam)
    @Middleware(AuthenticatedRoute)
    list(@CurrentUser() userId: string, @IdQuery('teamId') teamId: string){
        return this.#service.listForTeam(userId, teamId);
    }

    @Route(joinCodeRoutes.create)
    @Middleware(AuthenticatedRoute)
    @Status(201)
    create(@CurrentUser() userId: string, @Body() body: CreateJoinCodeInput){
        return this.#service.create(userId, body);
    }

    @Route(joinCodeRoutes.redeem)
    @Middleware(AuthenticatedRoute)
    redeem(@CurrentUser() userId: string, @Param('code') code: string){
        return this.#service.redeem(code, userId);
    }

    @Route(joinCodeRoutes.revoke)
    @Middleware(AuthenticatedRoute)
    @Status(204)
    revoke(@CurrentUser() userId: string, @IdParam('joinCodeId') joinCodeId: string){
        return this.#service.revoke(userId, joinCodeId);
    }
}
