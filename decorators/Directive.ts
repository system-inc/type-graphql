import { SymbolKeysNotSupportedError } from '@system-inc/type-graphql/errors';
import { getMetadataStorage } from '@system-inc/type-graphql/metadata/getMetadataStorage';
import { type ClassType } from '@system-inc/type-graphql/typings/utils/ClassType';

import { type MethodAndPropDecorator } from './types';

export function Directive(
    sdl: string,
): MethodAndPropDecorator & ClassDecorator & ParameterDecorator;
export function Directive(
    nameOrDefinition: string,
): MethodDecorator | PropertyDecorator | ClassDecorator | ParameterDecorator {
    return (
        targetOrPrototype: object,
        propertyKey: string | symbol | undefined,
        parameterIndexOrDescriptor: number | TypedPropertyDescriptor<unknown>,
    ) => {
        const directive = { nameOrDefinition, args: {} };

        if (typeof propertyKey === 'symbol') {
            throw new SymbolKeysNotSupportedError();
        }
        if (propertyKey) {
            if (typeof parameterIndexOrDescriptor === 'number') {
                getMetadataStorage().collectDirectiveArgumentMetadata({
                    // reflection boundary: decorator target is the class
                    target: targetOrPrototype.constructor as unknown as ClassType,
                    fieldName: propertyKey,
                    parameterIndex: parameterIndexOrDescriptor,
                    directive,
                });
            } else {
                getMetadataStorage().collectDirectiveFieldMetadata({
                    // reflection boundary: decorator target is the class
                    target: targetOrPrototype.constructor as unknown as ClassType,
                    fieldName: propertyKey,
                    directive,
                });
            }
        } else {
            getMetadataStorage().collectDirectiveClassMetadata({
                // reflection boundary: decorator target is the class
                target: targetOrPrototype as unknown as ClassType,
                directive,
            });
        }
    };
}
