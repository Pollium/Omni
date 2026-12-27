import { RuntimeError } from '@pollium/readable/app/errors';
import { MiddlewareFn } from '@pollium/readable/http/middleware';

export const MultipartRoute: MiddlewareFn = (req) => {
    if(!req.isMultipart()) throw new RuntimeError('the request is not multipart', 500);
};
