import OAuthService from '../services/oauth/OAuth';
import BaseController, { Controller, Route } from '@pollium/readable/http/Controller';
import { AuthenticatedRoute } from '@pollium/readable/auth/guards';
import { CurrentUser, SessionExpiresAt } from '@pollium/readable/auth/params';
import { Body } from '@pollium/readable/http/params';
import { Middleware } from '@pollium/readable/http/middleware';
import { HandoffInput } from '@omni/contracts/auth/http';
import { authRoutes } from '@omni/contracts/auth/routes';

@Controller('')
export default class HandoffController extends BaseController{
    #service = new OAuthService();

    @Route(authRoutes.handoff)
    @Middleware(AuthenticatedRoute)
    async issue(@CurrentUser() userId: string, @SessionExpiresAt() expiresAt: number, @Body() body: HandoffInput){
        return { code: await this.#service.issue(userId, expiresAt, body.challenge) };
    }
}
