import { type GraphQLResolveInfo } from 'graphql';

export type ArgsDictionary = Record<string, unknown>;

export interface ResolverData<TContextType extends object = object> {
    // The GraphQL parent/root resolve value: genuinely unknowable shape. Kept
    // `unknown` (not `any`) — the one site that indexes it narrows at the point
    // of use rather than letting the untyped value leak across the codebase.
    root: unknown;
    args: ArgsDictionary;
    context: TContextType;
    info: GraphQLResolveInfo;
}
