import { SymbolKeysNotSupportedError } from '@system-inc/type-graphql/errors';
import { getTypeDecoratorParams } from '@system-inc/type-graphql/helpers/decorators';
import { findType } from '@system-inc/type-graphql/helpers/findType';
import { getMetadataStorage } from '@system-inc/type-graphql/metadata/getMetadataStorage';
import { type ClassType } from '@system-inc/type-graphql/typings/utils/ClassType';

import {
    type AdvancedOptions,
    type MethodAndPropDecorator,
    type ReturnTypeFunc,
} from './types';

export type FieldOptions = AdvancedOptions & {
    /** Set to `true` to disable auth and all middlewares stack for this field resolver */
    simple?: boolean;
};

export function Field(): MethodAndPropDecorator;
export function Field(options: FieldOptions): MethodAndPropDecorator;
export function Field(
    returnTypeFunction?: ReturnTypeFunc,
    options?: FieldOptions,
): MethodAndPropDecorator;
export function Field(
    returnTypeFuncOrOptions?: ReturnTypeFunc | FieldOptions,
    maybeOptions?: FieldOptions,
): MethodDecorator | PropertyDecorator {
    return (prototype, propertyKey, descriptor) => {
        if (typeof propertyKey === 'symbol') {
            throw new SymbolKeysNotSupportedError();
        }

        const { options, returnTypeFunc } = getTypeDecoratorParams(
            returnTypeFuncOrOptions,
            maybeOptions,
        );
        const isResolver = Boolean(descriptor);
        const isResolverMethod = Boolean(descriptor && descriptor.value);

        const { getType, typeOptions } = findType({
            metadataKey: isResolverMethod ? 'design:returntype' : 'design:type',
            prototype,
            propertyKey,
            returnTypeFunc,
            typeOptions: options,
        });

        getMetadataStorage().collectClassFieldMetadata({
            name: propertyKey,
            schemaName: options.name || propertyKey,
            getType,
            typeOptions,
            complexity: options.complexity,
            // reflection boundary: decorator target is the class
            target: prototype.constructor as unknown as ClassType,
            description: options.description,
            deprecationReason: options.deprecationReason,
            simple: options.simple,
        });

        if (isResolver) {
            getMetadataStorage().collectFieldResolverMetadata({
                kind: 'internal',
                methodName: propertyKey,
                schemaName: options.name || propertyKey,
                // reflection boundary: decorator target is the class
                target: prototype.constructor as unknown as ClassType,
                complexity: options.complexity,
            });
        }
    };
}
