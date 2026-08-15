import { getTypeDecoratorParams } from '@system-inc/type-graphql/helpers/decorators';
import { getParameterBinding } from '@system-inc/type-graphql/helpers/params';
import { getMetadataStorage } from '@system-inc/type-graphql/metadata/getMetadataStorage';
import { type ParameterDecorator } from '@system-inc/type-graphql/typings';

import {
    type DecoratorTypeOptions,
    type DeprecationOptions,
    type DescriptionOptions,
    type ReturnTypeFunc,
    type ValidateOptions,
} from './types';

export type ArgOptions = DecoratorTypeOptions &
    DescriptionOptions &
    ValidateOptions &
    DeprecationOptions;

export function Arg(name: string, options?: ArgOptions): ParameterDecorator;
export function Arg(
    name: string,
    returnTypeFunc: ReturnTypeFunc,
    options?: ArgOptions,
): ParameterDecorator;
export function Arg(
    name: string,
    returnTypeFuncOrOptions?: ReturnTypeFunc | ArgOptions,
    maybeOptions?: ArgOptions,
): ParameterDecorator {
    return (prototype, propertyKey, parameterIndex) => {
        const { options, returnTypeFunc } = getTypeDecoratorParams(
            returnTypeFuncOrOptions,
            maybeOptions,
        );
        getMetadataStorage().collectHandlerParamMetadata({
            kind: 'arg',
            name,
            description: options.description,
            deprecationReason: options.deprecationReason,
            ...getParameterBinding({
                prototype,
                propertyKey,
                parameterIndex,
                returnTypeFunc,
                options,
                argName: name,
            }),
        });
    };
}
