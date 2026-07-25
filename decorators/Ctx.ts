import { SymbolKeysNotSupportedError } from '@system-inc/type-graphql/errors';
import { getMetadataStorage } from '@system-inc/type-graphql/metadata/getMetadataStorage';
import { type ParameterDecorator } from '@system-inc/type-graphql/typings';
import { type ClassType } from '@system-inc/type-graphql/typings/utils/ClassType';

export function Ctx(propertyName?: string): ParameterDecorator {
    return (prototype, propertyKey, parameterIndex) => {
        if (typeof propertyKey === 'symbol') {
            throw new SymbolKeysNotSupportedError();
        }

        getMetadataStorage().collectHandlerParamMetadata({
            kind: 'context',
            // reflection boundary: decorator target is the class
            target: prototype.constructor as unknown as ClassType,
            methodName: propertyKey,
            index: parameterIndex,
            propertyName,
        });
    };
}
