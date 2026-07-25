import { type Middleware } from '@system-inc/type-graphql/typings/middleware';
import { type ClassType } from '@system-inc/type-graphql/typings/utils/ClassType';

export interface MiddlewareMetadata {
    target: ClassType;
    fieldName: string;
    middlewares: Middleware[];
}

export type ResolverMiddlewareMetadata = Omit<MiddlewareMetadata, 'fieldName'>;
