import JoinCodeService from '../services/JoinCode';
import BaseController, { Controller, Route, Status } from '@pollium/readable/http/Controller';
import { AuthenticatedRoute } from '@pollium/readable/auth/guards';
import { CurrentUser } from '@pollium/readable/auth/params';
import { Body, IdParam, IdQuery, Param } from '@pollium/readable/http/params';
import { Middleware } from '@pollium/readable/http/middleware';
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
