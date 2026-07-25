import { ReflectMetadataMissingError } from '@system-inc/type-graphql/errors';
import { isThrowing } from '@system-inc/type-graphql/helpers/isThrowing';
import { type Middleware } from '@system-inc/type-graphql/typings/middleware';
import { type ClassType } from '@system-inc/type-graphql/typings/utils/ClassType';

import {
    type BaseResolverMetadata,
    type FieldResolverMetadata,
    type ResolverClassMetadata,
    type ResolverMiddlewareMetadata,
} from './definitions';

export function mapSuperResolverHandlers<T extends BaseResolverMetadata>(
    definitions: T[],
    superResolver: ClassType,
    resolverMetadata: ResolverClassMetadata,
): T[] {
    return definitions.map((metadata) =>
        metadata.target === superResolver
            ? {
                  ...metadata,
                  target: resolverMetadata.target,
                  resolverClassMetadata: resolverMetadata,
              }
            : metadata,
    );
}

export function mapSuperFieldResolverHandlers(
    definitions: FieldResolverMetadata[],
    superResolver: ClassType,
    resolverMetadata: ResolverClassMetadata,
) {
    const superMetadata = mapSuperResolverHandlers(
        definitions,
        superResolver,
        resolverMetadata,
    );

    return superMetadata.map((metadata) =>
        metadata.target === superResolver
            ? {
                  ...metadata,
                  getObjectType: isThrowing(metadata.getObjectType!)
                      ? resolverMetadata.getObjectType
                      : metadata.getObjectType,
              }
            : metadata,
    );
}

export function mapMiddlewareMetadataToArray(
    metadata: ResolverMiddlewareMetadata[],
): Middleware[] {
    return metadata
        .map((m) => m.middlewares)
        .reduce<Middleware[]>(
            (middlewares, resultArray) => resultArray.concat(middlewares),
            [],
        );
}

export function ensureReflectMetadataExists() {
    if (
        typeof Reflect !== 'object' ||
        typeof Reflect.getMetadata !== 'function'
    ) {
        throw new ReflectMetadataMissingError();
    }
}
