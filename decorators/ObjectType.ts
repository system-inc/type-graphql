import { getNameDecoratorParams } from '@system-inc/type-graphql/helpers/decorators';
import { getMetadataStorage } from '@system-inc/type-graphql/metadata/getMetadataStorage';
import { type AbstractClassType } from '@system-inc/type-graphql/typings/utils/AbstractClassType';
import { type ClassType } from '@system-inc/type-graphql/typings/utils/ClassType';

import { type DescriptionOptions, type ImplementsClassOptions } from './types';

export type ObjectTypeOptions = DescriptionOptions &
    ImplementsClassOptions & {
        /** Set to `true` to disable auth and all middlewares stack for all this Object Type fields resolvers */
        simpleResolvers?: boolean;
    };

export function ObjectType(): ClassDecorator;
export function ObjectType(options: ObjectTypeOptions): ClassDecorator;
export function ObjectType(
    name: string,
    options?: ObjectTypeOptions,
): ClassDecorator;
export function ObjectType(
    nameOrOptions?: string | ObjectTypeOptions,
    maybeOptions?: ObjectTypeOptions,
): ClassDecorator {
    const { name, options } = getNameDecoratorParams(
        nameOrOptions,
        maybeOptions,
    );
    const interfaceClasses =
        options.implements &&
        ([] as Array<ClassType | AbstractClassType>).concat(options.implements);

    return (target) => {
        getMetadataStorage().collectObjectMetadata({
            name: name || target.name,
            // reflection boundary: decorator target is the class
            target: target as unknown as ClassType,
            description: options.description,
            interfaceClasses,
            simpleResolvers: options.simpleResolvers,
        });
    };
}
