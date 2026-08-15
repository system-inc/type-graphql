import { SymbolKeysNotSupportedError } from '@system-inc/type-graphql/errors';
import { getMetadataStorage } from '@system-inc/type-graphql/metadata/getMetadataStorage';
import {
    type ParameterDecorator,
    type ResolverData,
} from '@system-inc/type-graphql/typings';
import { type ClassType } from '@system-inc/type-graphql/typings/utils/ClassType';

import { getParameterBinding } from '../helpers/params';
import { type CustomParamOptions } from '../metadata/definitions';
import { type ArgOptions } from './Arg';
import { type ReturnTypeFunc } from './types';

export interface CustomParameterOptions {
    arg?: {
        name: string;
        typeFunc: ReturnTypeFunc;
        options?: ArgOptions;
    };
}

export type ParameterResolver<TContextType extends object = object> = (
    resolverData: ResolverData<TContextType>,
) => unknown;

export function createParameterDecorator<TContextType extends object = object>(
    resolver: ParameterResolver<TContextType>,
    paramOptions: CustomParameterOptions = {},
): ParameterDecorator {
    return (prototype, propertyKey, parameterIndex) => {
        if (typeof propertyKey === 'symbol') {
            throw new SymbolKeysNotSupportedError();
        }

        const options: CustomParamOptions = {};
        if (paramOptions.arg) {
            options.arg = {
                kind: 'arg',
                name: paramOptions.arg.name,
                description: paramOptions.arg.options?.description,
                deprecationReason: paramOptions.arg.options?.deprecationReason,
                ...getParameterBinding({
                    prototype,
                    propertyKey,
                    parameterIndex,
                    returnTypeFunc: paramOptions.arg.typeFunc,
                    options: paramOptions.arg.options,
                    argName: paramOptions.arg.name,
                }),
            };
        }

        getMetadataStorage().collectHandlerParamMetadata({
            kind: 'custom',
            // reflection boundary: decorator target is the class
            target: prototype.constructor as unknown as ClassType,
            methodName: propertyKey,
            index: parameterIndex,
            // the generic ParameterResolver is stored under the base ResolverData
            // context; it is invoked with the concrete context at runtime
            resolver: resolver as (resolverData: ResolverData) => unknown,
            options,
        });
    };
}
