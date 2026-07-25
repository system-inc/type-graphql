import { getMetadataStorage } from '@system-inc/type-graphql/metadata/getMetadataStorage';
import { type ClassType } from '@system-inc/type-graphql/typings';

import { type ClassTypeResolver } from './types';

export function Resolver(): ClassDecorator;
export function Resolver(typeFunc: ClassTypeResolver): ClassDecorator;
export function Resolver(objectType: ClassType): ClassDecorator;
export function Resolver(
    objectTypeOrTypeFunc?: ClassType | ClassTypeResolver,
): ClassDecorator {
    return (target) => {
        // A class reference has a meaningful `.prototype`; a resolver thunk does not.
        const getObjectType = objectTypeOrTypeFunc
            ? (objectTypeOrTypeFunc as ClassType).prototype
                ? () => objectTypeOrTypeFunc as ClassType
                : (objectTypeOrTypeFunc as ClassTypeResolver)
            : () => {
                  throw new Error(
                      `No provided object type in '@Resolver' decorator for class '${target.name}!'`,
                  );
              };
        getMetadataStorage().collectResolverClassMetadata({
            // reflection boundary: decorator target is the class
            target: target as unknown as ClassType,
            getObjectType,
        });
    };
}
