import { SymbolKeysNotSupportedError } from '@system-inc/type-graphql/errors';
import { findType } from '@system-inc/type-graphql/helpers/findType';
import { getMetadataStorage } from '@system-inc/type-graphql/metadata/getMetadataStorage';
import { type ParameterDecorator } from '@system-inc/type-graphql/typings';
import { type ClassType } from '@system-inc/type-graphql/typings/utils/ClassType';

import { type TypeValueThunk } from './types';

export function Root(propertyName?: string): ParameterDecorator {
    return (prototype, propertyKey, parameterIndex) => {
        if (typeof propertyKey === 'symbol') {
            throw new SymbolKeysNotSupportedError();
        }

        let getType: TypeValueThunk | undefined;
        try {
            const typeInfo = findType({
                metadataKey: 'design:paramtypes',
                prototype,
                propertyKey,
                parameterIndex,
            });
            getType = typeInfo.getType;
        } catch {
            /* empty */
        }

        getMetadataStorage().collectHandlerParamMetadata({
            kind: 'root',
            // reflection boundary: decorator target is the class
            target: prototype.constructor as unknown as ClassType,
            methodName: propertyKey,
            index: parameterIndex,
            propertyName,
            getType,
        });
    };
}
