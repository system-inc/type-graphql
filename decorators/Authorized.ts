import { SymbolKeysNotSupportedError } from '@system-inc/type-graphql/errors';
import { getArrayFromOverloadedRest } from '@system-inc/type-graphql/helpers/decorators';
import { getMetadataStorage } from '@system-inc/type-graphql/metadata/getMetadataStorage';
import { type ClassType } from '@system-inc/type-graphql/typings/utils/ClassType';

import { type MethodPropClassDecorator } from './types';

export function Authorized(): MethodPropClassDecorator;
export function Authorized<RoleType = string>(
    roles: readonly RoleType[],
): MethodPropClassDecorator;
export function Authorized<RoleType = string>(
    ...roles: readonly RoleType[]
): MethodPropClassDecorator;
export function Authorized<RoleType = string>(
    ...rolesOrRolesArray: Array<RoleType | readonly RoleType[]>
): MethodPropClassDecorator {
    const roles = getArrayFromOverloadedRest(rolesOrRolesArray);

    // The runtime decorator serves all three roles (class, method, property);
    // TypeScript cannot verify a single narrow signature against the
    // PropertyDecorator & MethodDecorator & ClassDecorator intersection, so the
    // clean-typed body is cast to the union decorator type at the boundary.
    const decorator = (
        target: object,
        propertyKey?: string | symbol,
        _descriptor?: TypedPropertyDescriptor<unknown>,
    ) => {
        if (propertyKey == null) {
            getMetadataStorage().collectAuthorizedResolverMetadata({
                // reflection boundary: decorator target is the class
                target: target as unknown as ClassType,
                roles,
            });
            return;
        }

        if (typeof propertyKey === 'symbol') {
            throw new SymbolKeysNotSupportedError();
        }

        getMetadataStorage().collectAuthorizedFieldMetadata({
            // reflection boundary: decorator target is the class
            target: target.constructor as unknown as ClassType,
            fieldName: propertyKey,
            roles,
        });
    };
    return decorator as MethodPropClassDecorator;
}
