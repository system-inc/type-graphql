import { type GraphQLResolveInfo } from 'graphql';

import { type ArgsDictionary } from './resolver-data';

export interface SubscriptionHandlerData<
    TPayload = unknown,
    TArgs = ArgsDictionary,
    TContext = object,
> {
    payload: TPayload;
    args: TArgs;
    context: TContext;
    info: GraphQLResolveInfo;
}
