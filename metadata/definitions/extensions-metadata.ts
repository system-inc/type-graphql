import { type ClassType } from '@system-inc/type-graphql/typings/utils/ClassType';

export type ExtensionsMetadata = Readonly<Record<string, unknown>>;

export interface ExtensionsClassMetadata {
    target: ClassType;
    extensions: ExtensionsMetadata;
}

export interface ExtensionsFieldMetadata {
    target: ClassType;
    fieldName: string;
    extensions: ExtensionsMetadata;
}
