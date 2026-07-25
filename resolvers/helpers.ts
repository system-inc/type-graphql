import 'reflect-metadata';

import { AuthMiddleware } from '@system-inc/type-graphql/helpers/auth-middleware';
import { convertToType } from '@system-inc/type-graphql/helpers/types';
import {
    type BaseResolverMetadata,
    type ParamMetadata,
} from '@system-inc/type-graphql/metadata/definitions';
import { type ValidateSettings } from '@system-inc/type-graphql/schema/build-context';
import {
    type AuthChecker,
    type AuthMode,
    type ResolverData,
    type ValidatorFn,
} from '@system-inc/type-graphql/typings';
import {
    type Middleware,
    type MiddlewareClass,
    type MiddlewareFn,
} from '@system-inc/type-graphql/typings/middleware';
import { type IOCContainer } from '@system-inc/type-graphql/utils/container';
import { isPromiseLike } from '@system-inc/type-graphql/utils/isPromiseLike';

import { convertArgsToInstance, convertArgToInstance } from './convert-args';
import { validateArg } from './validate-arg';

export function getParams(
    params: ParamMetadata[],
    resolverData: ResolverData,
    globalValidate: ValidateSettings,
    globalValidateFn: ValidatorFn | undefined,
    resolverMetadata?: BaseResolverMetadata,
): Promise<unknown[]> | unknown[] {
    // Assign by each param's declared method-slot index, not by the order
    // type-graphql registered them. `.map()` would produce a dense array
    // of length `params.length` whose positions only coincidentally match
    // method slots — so any later write at `paramValues[methodSlot]` (for
    // `@InjectRequestContext`) could collide with a type-graphql value
    // sitting at the same position when the indices don't line up.
    const paramValues: unknown[] = [];
    for (const paramInfo of params) {
        let value: unknown;
        switch (paramInfo.kind) {
            case 'args':
                value = validateArg(
                    convertArgsToInstance(paramInfo, resolverData.args),
                    paramInfo.getType(),
                    resolverData,
                    globalValidate,
                    paramInfo.validateSettings,
                    globalValidateFn,
                    paramInfo.validateFn,
                );
                break;

            case 'arg':
                value = validateArg(
                    convertArgToInstance(paramInfo, resolverData.args),
                    paramInfo.getType(),
                    resolverData,
                    globalValidate,
                    paramInfo.validateSettings,
                    globalValidateFn,
                    paramInfo.validateFn,
                );
                break;

            case 'context':
                if (paramInfo.propertyName) {
                    // The GraphQL context is a dynamic bag indexed by the
                    // decorated property name at the reflection boundary.
                    value = (resolverData.context as Record<string, unknown>)[
                        paramInfo.propertyName
                    ];
                } else {
                    value = resolverData.context;
                }
                break;

            case 'root': {
                const rootValue = paramInfo.propertyName
                    ? // the parent resolve value is a dynamic bag indexed by the
                      // decorated property name at the reflection boundary
                      (resolverData.root as Record<string, unknown>)[
                          paramInfo.propertyName
                      ]
                    : resolverData.root;
                if (!paramInfo.getType) {
                    value = rootValue;
                } else {
                    // the parent resolve value is an object at runtime
                    value = convertToType(
                        paramInfo.getType(),
                        rootValue as object,
                    );
                }
                break;
            }

            case 'info':
                value = resolverData.info;
                break;

            case 'pubSub':
                // pubSub params are resolved by the subscription path, not here; leave
                // the slot undefined so `.apply` passes `undefined` as normal.
                break;

            case 'custom':
                if (paramInfo.options.arg) {
                    const arg = paramInfo.options.arg!;
                    value = validateArg(
                        convertArgToInstance(arg, resolverData.args),
                        arg.getType(),
                        resolverData,
                        globalValidate,
                        arg.validateSettings,
                        globalValidateFn,
                        arg.validateFn,
                    ).then(() => paramInfo.resolver(resolverData));
                } else {
                    value = paramInfo.resolver(resolverData);
                }
                break;
        }
        paramValues[paramInfo.index] = value;
    }

    // resolve any @InjectRequestContext() decorated parameters. The GraphQL
    // context is a dynamic bag; `request` (and its nested `.context`, a
    // framework RequestContext with a `.get(key)` accessor) is injected by the
    // framework and its shape isn't known to type-graphql, so it is narrowed
    // here at the reflection boundary.
    const request = (resolverData.context as Record<string, unknown>)
        ?.request as { context: { get(key: unknown): unknown } } | undefined;
    if (request && resolverMetadata) {
        const requestContext = request.context;

        // whole context injection — write the RC into every registered index
        const requestContextIndices: number[] | undefined = Reflect.getMetadata(
            'base:requestContextIndex',
            resolverMetadata.target.prototype,
            resolverMetadata.methodName,
        );
        if (requestContextIndices) {
            for (const index of requestContextIndices) {
                paramValues[index] = requestContext;
            }
        }

        // key-based extractions
        const extractions: Map<number, { name: string }> | undefined =
            Reflect.getMetadata(
                'base:requestContextExtractions',
                resolverMetadata.target.prototype,
                resolverMetadata.methodName,
            );
        if (extractions) {
            for (const [index, key] of extractions) {
                paramValues[index] = requestContext.get(key);
            }
        }
    }
    // `some` on a sparse array skips holes; any remaining holes are method
    // slots that neither type-graphql nor the RC decorators owned, and
    // `.apply(this, paramValues)` will pass `undefined` for them, matching
    // normal JS function-call semantics.
    if (paramValues.some(isPromiseLike)) {
        return Promise.all(paramValues);
    }
    return paramValues;
}

export function applyAuthChecker(
    middlewares: Array<Middleware>,
    authChecker: AuthChecker<object, unknown> | undefined,
    container: IOCContainer,
    authMode: AuthMode,
    roles: unknown[] | undefined,
) {
    if (authChecker && roles) {
        middlewares.unshift(
            AuthMiddleware(authChecker, container, authMode, roles),
        );
    }
}

export function applyMiddlewares(
    container: IOCContainer,
    resolverData: ResolverData,
    middlewares: Array<Middleware>,
    resolverHandlerFunction: () => unknown,
): Promise<unknown> {
    if (middlewares.length === 0) {
        return resolverHandlerFunction() as Promise<unknown>;
    }
    let middlewaresIndex = -1;
    async function dispatchHandler(currentIndex: number): Promise<unknown> {
        if (currentIndex <= middlewaresIndex) {
            throw new Error('next() called multiple times');
        }
        middlewaresIndex = currentIndex;
        let handlerFn: MiddlewareFn;
        if (currentIndex === middlewares.length) {
            // The terminal handler ignores the (action, next) params a MiddlewareFn
            // receives; adapt it into the middleware slot.
            handlerFn = resolverHandlerFunction as MiddlewareFn;
        } else {
            const currentMiddleware = middlewares[currentIndex];
            // Arrow function or class
            if (currentMiddleware.prototype !== undefined) {
                const middlewareClassInstance = await container.getInstance(
                    currentMiddleware as MiddlewareClass,
                    resolverData,
                );
                handlerFn = middlewareClassInstance.use.bind(
                    middlewareClassInstance,
                );
            } else {
                handlerFn = currentMiddleware as MiddlewareFn;
            }
        }
        let nextResult: unknown;
        const result = await handlerFn(resolverData, async () => {
            nextResult = await dispatchHandler(currentIndex + 1);
            return nextResult;
        });
        return result !== undefined ? result : nextResult;
    }

    return dispatchHandler(0);
}
