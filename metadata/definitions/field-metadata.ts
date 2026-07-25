import {
    type TypeOptions,
    type TypeValueThunk,
} from '@system-inc/type-graphql/decorators/types';
import { type Complexity } from '@system-inc/type-graphql/typings';
import { type Middleware } from '@system-inc/type-graphql/typings/middleware';
import { type ClassType } from '@system-inc/type-graphql/typings/utils/ClassType';

import { type DirectiveMetadata } from './directive-metadata';
import { type ExtensionsMetadata } from './extensions-metadata';
import { type ParamMetadata } from './param-metadata';

export interface FieldMetadata {
    target: ClassType;
    schemaName: string;
    name: string;
    getType: TypeValueThunk;
    typeOptions: TypeOptions;
    description: string | undefined;
    deprecationReason: string | undefined;
    complexity: Complexity | undefined;
    params?: ParamMetadata[];
    roles?: unknown[];
    middlewares?: Middleware[];
    directives?: DirectiveMetadata[];
    extensions?: ExtensionsMetadata;
    simple?: boolean;
}
