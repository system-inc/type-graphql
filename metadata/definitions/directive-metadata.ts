import { type ClassType } from '@system-inc/type-graphql/typings/utils/ClassType';

export interface DirectiveMetadata {
    nameOrDefinition: string;
    args: Record<string, string>;
}

export interface DirectiveClassMetadata {
    target: ClassType;
    directive: DirectiveMetadata;
}

export interface DirectiveFieldMetadata {
    target: ClassType;
    fieldName: string;
    directive: DirectiveMetadata;
}

export interface DirectiveArgumentMetadata {
    target: ClassType;
    fieldName: string;
    parameterIndex: number;
    directive: DirectiveMetadata;
}
