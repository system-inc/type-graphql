import { type ClassType } from '@system-inc/type-graphql/typings/utils/ClassType';

import { type DirectiveMetadata } from './directive-metadata';
import { type ExtensionsMetadata } from './extensions-metadata';
import { type FieldMetadata } from './field-metadata';

export interface ClassMetadata {
    name: string;
    target: ClassType;
    fields?: FieldMetadata[];
    description?: string;
    directives?: DirectiveMetadata[];
    extensions?: ExtensionsMetadata;
    simpleResolvers?: boolean;
}
