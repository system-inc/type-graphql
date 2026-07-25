import { SymbolKeysNotSupportedError } from '@system-inc/type-graphql/errors';
import { type ExtensionsMetadata } from '@system-inc/type-graphql/metadata/definitions';
import { getMetadataStorage } from '@system-inc/type-graphql/metadata/getMetadataStorage';
import { type ClassType } from '@system-inc/type-graphql/typings/utils/ClassType';

import { type MethodAndPropDecorator } from './types';

export function Extensions(
    extensions: ExtensionsMetadata,
): MethodAndPropDecorator & ClassDecorator;
export function Extensions(
    extensions: ExtensionsMetadata,
): MethodDecorator | PropertyDecorator | ClassDecorator {
    return (targetOrPrototype, propertyKey, _descriptor) => {
        if (typeof propertyKey === 'symbol') {
            throw new SymbolKeysNotSupportedError();
        }
        if (propertyKey) {
            getMetadataStorage().collectExtensionsFieldMetadata({
                // reflection boundary: decorator target is the class
                target: targetOrPrototype.constructor as unknown as ClassType,
                fieldName: propertyKey,
                extensions,
            });
        } else {
            getMetadataStorage().collectExtensionsClassMetadata({
                // reflection boundary: decorator target is the class
                target: targetOrPrototype as unknown as ClassType,
                extensions,
            });
        }
    };
}
