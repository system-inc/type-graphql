import { SymbolKeysNotSupportedError } from '@system-inc/type-graphql/errors';
import { getTypeDecoratorParams } from '@system-inc/type-graphql/helpers/decorators';
import { findType } from '@system-inc/type-graphql/helpers/findType';
import { getMetadataStorage } from '@system-inc/type-graphql/metadata/getMetadataStorage';
import { type ClassType } from '@system-inc/type-graphql/typings/utils/ClassType';

import {
    type AdvancedOptions,
    type ReturnTypeFunc,
    type TypeOptions,
    type TypeValueThunk,
} from './types';

export function FieldResolver(): MethodDecorator;
export function FieldResolver(options: AdvancedOptions): MethodDecorator;
export function FieldResolver(
    returnTypeFunction?: ReturnTypeFunc,
    options?: AdvancedOptions,
): MethodDecorator;
export function FieldResolver(
    returnTypeFuncOrOptions?: ReturnTypeFunc | AdvancedOptions,
    maybeOptions?: AdvancedOptions,
): MethodDecorator {
    return (prototype, propertyKey) => {
        if (typeof propertyKey === 'symbol') {
            throw new SymbolKeysNotSupportedError();
        }

        let getType: TypeValueThunk | undefined;
        let typeOptions: TypeOptions | undefined;

        const { options, returnTypeFunc } = getTypeDecoratorParams(
            returnTypeFuncOrOptions,
            maybeOptions,
        );

        // try to get return type info
        try {
            const typeInfo = findType({
                metadataKey: 'design:returntype',
                prototype,
                propertyKey,
                returnTypeFunc,
                typeOptions: options,
            });
            typeOptions = typeInfo.typeOptions;
            getType = typeInfo.getType;
        } catch {
            /* empty */
        }

        getMetadataStorage().collectFieldResolverMetadata({
            kind: 'external',
            methodName: propertyKey,
            schemaName: options.name || propertyKey,
            // reflection boundary: decorator target is the class
            target: prototype.constructor as unknown as ClassType,
            getType,
            typeOptions,
            complexity: options.complexity,
            description: options.description,
            deprecationReason: options.deprecationReason,
        });
    };
}
