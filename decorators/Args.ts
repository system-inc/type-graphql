import { getTypeDecoratorParams } from '@system-inc/type-graphql/helpers/decorators';
import { getParameterBinding } from '@system-inc/type-graphql/helpers/params';
import { getMetadataStorage } from '@system-inc/type-graphql/metadata/getMetadataStorage';
import { type ParameterDecorator } from '@system-inc/type-graphql/typings';

import { type ReturnTypeFunc, type ValidateOptions } from './types';

export function Args(): ParameterDecorator;
export function Args(options: ValidateOptions): ParameterDecorator;
export function Args(
    paramTypeFunction: ReturnTypeFunc,
    options?: ValidateOptions,
): ParameterDecorator;
export function Args(
    paramTypeFnOrOptions?: ReturnTypeFunc | ValidateOptions,
    maybeOptions?: ValidateOptions,
): ParameterDecorator {
    const { options, returnTypeFunc } = getTypeDecoratorParams(
        paramTypeFnOrOptions,
        maybeOptions,
    );
    return (prototype, propertyKey, parameterIndex) => {
        getMetadataStorage().collectHandlerParamMetadata({
            kind: 'args',
            ...getParameterBinding({
                prototype,
                propertyKey,
                parameterIndex,
                returnTypeFunc,
                options,
            }),
        });
    };
}
