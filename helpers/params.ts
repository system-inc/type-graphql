import {
    type ReturnTypeFunc,
    type TypeOptions,
    type ValidateOptions,
} from '@system-inc/type-graphql/decorators/types';
import { SymbolKeysNotSupportedError } from '@system-inc/type-graphql/errors';
import { type CommonArgMetadata } from '@system-inc/type-graphql/metadata/definitions';
import { type ClassType } from '@system-inc/type-graphql/typings/utils/ClassType';

import { findType } from './findType';

export interface ParameterBinding {
    prototype: object;
    propertyKey: string | symbol;
    parameterIndex: number;
    argName?: string;
    returnTypeFunc?: ReturnTypeFunc;
    options?: TypeOptions & ValidateOptions;
}
export function getParameterBinding({
    prototype,
    propertyKey,
    parameterIndex,
    argName,
    returnTypeFunc,
    options = {},
}: ParameterBinding): CommonArgMetadata {
    if (typeof propertyKey === 'symbol') {
        throw new SymbolKeysNotSupportedError();
    }

    const { getType, typeOptions } = findType({
        metadataKey: 'design:paramtypes',
        prototype,
        propertyKey,
        parameterIndex,
        argName,
        returnTypeFunc,
        typeOptions: options,
    });

    return {
        target: prototype.constructor as unknown as ClassType,
        methodName: propertyKey,
        index: parameterIndex,
        getType,
        typeOptions,
        validateSettings: options.validate,
        validateFn: options.validateFn,
    };
}
