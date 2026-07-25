import { getNameDecoratorParams } from '@system-inc/type-graphql/helpers/decorators';
import { getMetadataStorage } from '@system-inc/type-graphql/metadata/getMetadataStorage';
import { type AbstractClassType } from '@system-inc/type-graphql/typings/utils/AbstractClassType';
import { type ClassType } from '@system-inc/type-graphql/typings/utils/ClassType';

import {
    type DescriptionOptions,
    type ImplementsClassOptions,
    type ResolveTypeOptions,
} from './types';

export type InterfaceTypeOptions = DescriptionOptions &
    ResolveTypeOptions &
    ImplementsClassOptions & {
        /**
         * Set to false to prevent emitting in schema all object types
         * that implements this interface type.
         */
        autoRegisterImplementations?: boolean;
    };

export function InterfaceType(): ClassDecorator;
export function InterfaceType(options: InterfaceTypeOptions): ClassDecorator;
export function InterfaceType(
    name: string,
    options?: InterfaceTypeOptions,
): ClassDecorator;
export function InterfaceType(
    nameOrOptions?: string | InterfaceTypeOptions,
    maybeOptions?: InterfaceTypeOptions,
): ClassDecorator {
    const { name, options } = getNameDecoratorParams(
        nameOrOptions,
        maybeOptions,
    );
    const interfaceClasses =
        options.implements &&
        ([] as Array<ClassType | AbstractClassType>).concat(options.implements);
    return (target) => {
        getMetadataStorage().collectInterfaceMetadata({
            name: name || target.name,
            // reflection boundary: decorator target is the class
            target: target as unknown as ClassType,
            interfaceClasses,
            autoRegisteringDisabled:
                options.autoRegisterImplementations === false,
            ...options,
        });
    };
}
