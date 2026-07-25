import { type TypeResolver } from '@system-inc/type-graphql/typings';
import { type AbstractClassType } from '@system-inc/type-graphql/typings/utils/AbstractClassType';
import { type ClassType } from '@system-inc/type-graphql/typings/utils/ClassType';

import { type ClassMetadata } from './class-metadata';

export type InterfaceClassMetadata = {
    resolveType?: TypeResolver<unknown, object>;
    autoRegisteringDisabled: boolean;
    interfaceClasses: Array<ClassType | AbstractClassType> | undefined;
} & ClassMetadata;
