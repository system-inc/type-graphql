import {
    type Middleware,
    type MiddlewareFn,
} from '@system-inc/type-graphql/typings/middleware';

import { UseMiddleware } from './UseMiddleware';

export function createResolverClassMiddlewareDecorator<
    TContextType extends object = object,
>(resolver: MiddlewareFn<TContextType>): ClassDecorator {
    // The caller-facing generic keeps the resolver's context typed; UseMiddleware
    // stores middleware type-erased, so widen to the base Middleware here.
    return UseMiddleware(resolver as Middleware);
}
