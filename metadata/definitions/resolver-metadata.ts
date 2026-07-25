import {
    type ClassTypeResolver,
    type SubscriptionFilterFunc,
    type SubscriptionSubscribeFunc,
    type SubscriptionTopicIdFunc,
    type SubscriptionTopicsFunc,
    type TypeOptions,
    type TypeValueThunk,
} from '@system-inc/type-graphql/decorators/types';
import { type Complexity } from '@system-inc/type-graphql/typings';
import { type Middleware } from '@system-inc/type-graphql/typings/middleware';
import { type ClassType } from '@system-inc/type-graphql/typings/utils/ClassType';

import { type DirectiveMetadata } from './directive-metadata';
import { type ExtensionsMetadata } from './extensions-metadata';
import { type ParamMetadata } from './param-metadata';

export interface BaseResolverMetadata {
    methodName: string;
    schemaName: string;
    target: ClassType;
    complexity: Complexity | undefined;
    resolverClassMetadata?: ResolverClassMetadata;
    params?: ParamMetadata[];
    roles?: unknown[];
    middlewares?: Middleware[];
    directives?: DirectiveMetadata[];
    extensions?: ExtensionsMetadata;
}

export type ResolverMetadata = {
    getReturnType: TypeValueThunk;
    returnTypeOptions: TypeOptions;
    description?: string;
    deprecationReason?: string;
} & BaseResolverMetadata;

export type FieldResolverMetadata = {
    kind: 'internal' | 'external';
    description?: string;
    deprecationReason?: string;
    getType?: TypeValueThunk;
    typeOptions?: TypeOptions;
    getObjectType?: ClassTypeResolver;
} & BaseResolverMetadata;

export type SubscriptionResolverMetadata = {
    topics: string | string[] | SubscriptionTopicsFunc | undefined;
    topicId: SubscriptionTopicIdFunc | undefined;
    filter: SubscriptionFilterFunc | undefined;
    subscribe: SubscriptionSubscribeFunc | undefined;
} & ResolverMetadata;

export interface ResolverClassMetadata {
    target: ClassType;
    getObjectType: ClassTypeResolver;
    superResolver?: ResolverClassMetadata;
}
