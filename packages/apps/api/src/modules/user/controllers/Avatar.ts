import AvatarService from '../services/account/Avatar';
import BaseController, { Controller, Route } from '@pollium/readable/http/Controller';
import { IdParam } from '@pollium/readable/http/params';
import { userRoutes } from '@omni/contracts/user/routes';

@Controller('')
export default class AvatarController extends BaseController{
    #service = new AvatarService();

    @Route(userRoutes.avatar)
    read(@IdParam('userId') userId: string){
        return this.#service.read(userId);
    }
}
