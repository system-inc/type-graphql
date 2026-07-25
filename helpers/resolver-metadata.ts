import {
    type AdvancedOptions,
    type ReturnTypeFunc,
} from '@system-inc/type-graphql/decorators/types';
import { SymbolKeysNotSupportedError } from '@system-inc/type-graphql/errors';
import { type ResolverMetadata } from '@system-inc/type-graphql/metadata/definitions';
import { type ClassType } from '@system-inc/type-graphql/typings/utils/ClassType';

import { findType } from './findType';

export function getResolverMetadata(
    prototype: object,
    propertyKey: string | symbol,
    returnTypeFunc?: ReturnTypeFunc,
    options: AdvancedOptions = {},
): ResolverMetadata {
    if (typeof propertyKey === 'symbol') {
        throw new SymbolKeysNotSupportedError();
    }

    const { getType, typeOptions } = findType({
        metadataKey: 'design:returntype',
        prototype,
        propertyKey,
        returnTypeFunc,
        typeOptions: options,
    });

    const methodName = propertyKey as keyof typeof prototype;

    return {
        methodName,
        schemaName: options.name || methodName,
        target: prototype.constructor as unknown as ClassType,
        getReturnType: getType,
        returnTypeOptions: typeOptions,
        description: options.description,
        deprecationReason: options.deprecationReason,
        complexity: options.complexity,
    };
}
