import { type GraphQLResolveInfo } from 'graphql';

import { type ArgsDictionary } from './resolver-data';

export interface SubscribeResolverData<
    TSource = unknown,
    TArgs = ArgsDictionary,
    TContext = object,
> {
    source: TSource;
    args: TArgs;
    context: TContext;
    info: GraphQLResolveInfo;
}
