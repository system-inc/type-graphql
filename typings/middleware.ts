import { type Constructor } from '@system-inc/type-graphql/typings/utils/Constructor';

import { type ResolverData } from './resolver-data';

export type NextFn = () => Promise<unknown>;

export type MiddlewareFn<TContext extends object = object> = (
    action: ResolverData<TContext>,
    next: NextFn,
) => Promise<unknown>;

export interface MiddlewareInterface<TContext extends object = object> {
    use: MiddlewareFn<TContext>;
}
export type MiddlewareClass<TContext extends object = object> = Constructor<
    MiddlewareInterface<TContext>
>;

export type Middleware<TContext extends object = object> =
    MiddlewareFn<TContext> | MiddlewareClass<TContext>;
