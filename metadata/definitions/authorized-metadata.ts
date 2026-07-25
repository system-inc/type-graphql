import { type ClassType } from '@system-inc/type-graphql/typings/utils/ClassType';

export interface AuthorizedMetadata {
    target: ClassType;
    fieldName: string;
    roles: unknown[];
}

export type AuthorizedClassMetadata = Omit<AuthorizedMetadata, 'fieldName'>;
