import {
    type RecursiveArray,
    type ReturnTypeFunc,
    type TypeOptions,
    type TypeValue,
    type TypeValueThunk,
} from '@system-inc/type-graphql/decorators/types';
import { NoExplicitTypeError } from '@system-inc/type-graphql/errors';
import { ensureReflectMetadataExists } from '@system-inc/type-graphql/metadata/utils';
import { type Constructor } from '@system-inc/type-graphql/typings/utils/Constructor';

import { bannedTypes } from './returnTypes';

export type MetadataKey =
    'design:type' | 'design:returntype' | 'design:paramtypes';

export interface ResolvedType {
    getType: TypeValueThunk;
    typeOptions: TypeOptions;
}

export interface GetTypeParams {
    metadataKey: MetadataKey;
    prototype: object;
    propertyKey: string;
    parameterIndex?: number;
    argName?: string;
    returnTypeFunc?: ReturnTypeFunc;
    typeOptions?: TypeOptions;
}

function findTypeValueArrayDepth(
    [typeValueOrArray]: RecursiveArray<TypeValue>,
    innerDepth = 1,
): { depth: number; returnType: TypeValue } {
    if (!Array.isArray(typeValueOrArray)) {
        return { depth: innerDepth, returnType: typeValueOrArray };
    }
    return findTypeValueArrayDepth(typeValueOrArray, innerDepth + 1);
}

export function findType({
    metadataKey,
    prototype,
    propertyKey,
    parameterIndex,
    argName,
    returnTypeFunc,
    typeOptions = {},
}: GetTypeParams): ResolvedType {
    const options: TypeOptions = { ...typeOptions };
    let metadataDesignType: Constructor<object> | undefined;
    ensureReflectMetadataExists();
    const reflectedType:
        Constructor<object>[] | Constructor<object> | undefined =
        Reflect.getMetadata(metadataKey, prototype, propertyKey);
    if (reflectedType) {
        if (metadataKey === 'design:paramtypes') {
            metadataDesignType = (reflectedType as Constructor<object>[])[
                parameterIndex!
            ];
        } else {
            metadataDesignType = reflectedType as Constructor<object>;
        }
    }

    if (
        !returnTypeFunc &&
        (!metadataDesignType || bannedTypes.includes(metadataDesignType))
    ) {
        throw new NoExplicitTypeError(
            prototype.constructor.name,
            propertyKey,
            parameterIndex,
            argName,
        );
    }

    if (returnTypeFunc) {
        const getType = () => {
            const returnTypeFuncReturnValue = returnTypeFunc();
            if (Array.isArray(returnTypeFuncReturnValue)) {
                const { depth, returnType } = findTypeValueArrayDepth(
                    returnTypeFuncReturnValue,
                );
                options.array = true;
                options.arrayDepth = depth;
                return returnType;
            }
            return returnTypeFuncReturnValue;
        };
        return {
            getType,
            typeOptions: options,
        };
    }
    if (metadataDesignType) {
        return {
            getType: () => metadataDesignType!,
            typeOptions: options,
        };
    }
    throw new Error('Ops... this should never happen :)');
}
