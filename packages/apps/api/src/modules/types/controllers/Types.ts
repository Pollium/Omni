import TypesService from '../services/Types';
import BaseController, { Controller, Route } from '@pollium/readable/http/Controller';
import { Middleware } from '@pollium/readable/http/middleware';
import { ServiceKeyRoute } from '@pollium/readable/http/call';
import { typeRoutes } from '@omni/contracts/types/routes';
import { config } from '@/shared/config';

@Controller('')
@Middleware(ServiceKeyRoute(config.serviceKeyHeader, config.serviceKey))
export default class TypesController extends BaseController{
    #types = new TypesService();

    @Route(typeRoutes.bundle)
    bundle(){
        return this.#types.bundle();
    }
}
