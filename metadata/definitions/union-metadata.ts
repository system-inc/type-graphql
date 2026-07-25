import {
    type ClassType,
    type TypeResolver,
} from '@system-inc/type-graphql/typings';

export interface UnionMetadata {
    getClassTypes: () => ClassType[];
    name: string;
    description?: string;
    resolveType?: TypeResolver<unknown, object>;
}
export type UnionMetadataWithSymbol = {
    symbol: symbol;
} & UnionMetadata;
