import { type UnionFromClasses } from '@system-inc/type-graphql/helpers/utils';
import { getMetadataStorage } from '@system-inc/type-graphql/metadata/getMetadataStorage';
import { type ClassType } from '@system-inc/type-graphql/typings';
import { type TypeResolver } from '@system-inc/type-graphql/typings/TypeResolver';

import { type ResolveTypeOptions } from './types';

export type UnionTypeConfig<TClassTypes extends readonly ClassType[]> = {
    name: string;
    description?: string;
    types: () => TClassTypes;
} & ResolveTypeOptions<UnionFromClasses<TClassTypes>>;

export function createUnionType<T extends readonly ClassType[]>(
    config: UnionTypeConfig<T>,
): UnionFromClasses<T>;
export function createUnionType({
    name,
    description,
    types,
    resolveType,
}: UnionTypeConfig<ClassType[]>): unknown {
    const unionMetadataSymbol = getMetadataStorage().collectUnionMetadata({
        name,
        description,
        getClassTypes: types,
        // The config's resolver is typed to the concrete union source; the
        // metadata store holds it type-erased (it is invoked with that same
        // concrete value at runtime), so widen the source at this boundary.
        resolveType: resolveType as TypeResolver<unknown, object> | undefined,
    });
    return unionMetadataSymbol;
}
