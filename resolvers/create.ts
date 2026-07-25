import { type GraphQLFieldResolver } from 'graphql';

import { AuthMiddleware } from '@system-inc/type-graphql/helpers/auth-middleware';
import { convertToType } from '@system-inc/type-graphql/helpers/types';
import {
    type BaseResolverMetadata,
    type FieldMetadata,
    type FieldResolverMetadata,
} from '@system-inc/type-graphql/metadata/definitions';
import { BuildContext } from '@system-inc/type-graphql/schema/build-context';
import {
    type ArgsDictionary,
    type ResolverData,
} from '@system-inc/type-graphql/typings';
import { type IOCContainer } from '@system-inc/type-graphql/utils/container';
import { isPromiseLike } from '@system-inc/type-graphql/utils/isPromiseLike';

import { applyAuthChecker, applyMiddlewares, getParams } from './helpers';

// A resolver target is a class instance whose methods and getters are invoked
// dynamically by name from reflected metadata; the concrete instance shape is
// unknowable at schema-build time, so index it as a bag of members. Each member
// is either a method (invoked via `.apply`) or a getter value (read directly).
type ResolverTargetInstance = Record<string, unknown>;
type ResolverMethod = (...args: unknown[]) => unknown;

export function createHandlerResolver(
    resolverMetadata: BaseResolverMetadata,
): GraphQLFieldResolver<unknown, unknown, ArgsDictionary> {
    const {
        validate: globalValidate,
        validateFn,
        authChecker,
        authMode,
        globalMiddlewares,
        container,
    } = BuildContext;
    const middlewares = globalMiddlewares.concat(resolverMetadata.middlewares!);
    applyAuthChecker(
        middlewares,
        authChecker,
        container,
        authMode,
        resolverMetadata.roles,
    );

    return (root, args, context, info) => {
        const resolverData: ResolverData = {
            root,
            args,
            // framework boundary: graphql hands context untyped; ours is always an object
            context: context as object,
            info,
        };
        // the token is the resolver class, so the resolved instance is the
        // resolver target the call site knows
        const targetInstanceOrPromise = container.getInstance(
            resolverMetadata.target,
            resolverData,
        ) as Promise<ResolverTargetInstance> | ResolverTargetInstance;
        if (isPromiseLike(targetInstanceOrPromise)) {
            return targetInstanceOrPromise.then((targetInstance) =>
                applyMiddlewares(container, resolverData, middlewares, () => {
                    const params: Promise<unknown[]> | unknown[] = getParams(
                        resolverMetadata.params!,
                        resolverData,
                        globalValidate,
                        validateFn,
                        resolverMetadata,
                    );
                    const method = targetInstance[
                        resolverMetadata.methodName
                    ] as ResolverMethod;
                    if (isPromiseLike(params)) {
                        return params.then((resolvedParams) =>
                            method.apply(targetInstance, resolvedParams),
                        );
                    }
                    return method.apply(targetInstance, params);
                }),
            );
        }
        return applyMiddlewares(container, resolverData, middlewares, () => {
            const params: Promise<unknown[]> | unknown[] = getParams(
                resolverMetadata.params!,
                resolverData,
                globalValidate,
                validateFn,
                resolverMetadata,
            );
            const targetInstance = targetInstanceOrPromise;
            const method = targetInstance[
                resolverMetadata.methodName
            ] as ResolverMethod;
            if (isPromiseLike(params)) {
                return params.then((resolvedParams) =>
                    method.apply(targetInstance, resolvedParams),
                );
            }
            return method.apply(targetInstance, params);
        });
    };
}

export function createAdvancedFieldResolver(
    fieldResolverMetadata: FieldResolverMetadata,
): GraphQLFieldResolver<unknown, unknown, ArgsDictionary> {
    if (fieldResolverMetadata.kind === 'external') {
        return createHandlerResolver(fieldResolverMetadata);
    }

    const targetType = fieldResolverMetadata.getObjectType!();
    const {
        validate: globalValidate,
        validateFn,
        authChecker,
        authMode,
        globalMiddlewares,
        container,
    } = BuildContext;
    const middlewares = globalMiddlewares.concat(
        fieldResolverMetadata.middlewares!,
    );
    applyAuthChecker(
        middlewares,
        authChecker,
        container,
        authMode,
        fieldResolverMetadata.roles,
    );

    return (root, args, context, info) => {
        const resolverData: ResolverData = {
            root,
            args,
            // framework boundary: graphql hands context untyped; ours is always an object
            context: context as object,
            info,
        };
        const targetInstance = convertToType(
            targetType,
            root as object,
        ) as ResolverTargetInstance;
        return applyMiddlewares(container, resolverData, middlewares, () => {
            const handlerOrGetterValue =
                targetInstance[fieldResolverMetadata.methodName];
            if (typeof handlerOrGetterValue !== 'function') {
                // getter
                return handlerOrGetterValue;
            }
            // method
            const handler = handlerOrGetterValue as ResolverMethod;
            const params: Promise<unknown[]> | unknown[] = getParams(
                fieldResolverMetadata.params!,
                resolverData,
                globalValidate,
                validateFn,
                fieldResolverMetadata,
            );
            if (isPromiseLike(params)) {
                return params.then((resolvedParams) =>
                    handler.apply(targetInstance, resolvedParams),
                );
            }
            return handler.apply(targetInstance, params);
        });
    };
}

export function createBasicFieldResolver(
    fieldMetadata: FieldMetadata,
): GraphQLFieldResolver<unknown, unknown, ArgsDictionary> {
    const { authChecker, authMode, container } = BuildContext;
    const middlewares = [...fieldMetadata.middlewares!];
    applyAuthChecker(
        middlewares,
        authChecker,
        container,
        authMode,
        fieldMetadata.roles,
    );

    return (root, args, context, info) => {
        const resolverData: ResolverData = {
            root,
            args,
            // framework boundary: graphql hands context untyped; ours is always an object
            context: context as object,
            info,
        };
        return applyMiddlewares(
            container,
            resolverData,
            middlewares,
            () => (root as ResolverTargetInstance)[fieldMetadata.name],
        );
    };
}

export function wrapResolverWithAuthChecker(
    resolver: GraphQLFieldResolver<unknown, unknown>,
    container: IOCContainer,
    roles: unknown[] | undefined,
): GraphQLFieldResolver<unknown, unknown> {
    const { authChecker, authMode } = BuildContext;
    if (!authChecker || !roles) {
        return resolver;
    }

    return (root, args, context, info) => {
        const resolverData: ResolverData = {
            root,
            args,
            // framework boundary: graphql hands context untyped; ours is always an object
            context: context as object,
            info,
        };
        return AuthMiddleware(
            authChecker,
            container,
            authMode,
            roles,
        )(resolverData, async () => resolver(root, args, context, info));
    };
}
