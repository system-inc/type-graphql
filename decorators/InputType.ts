import { getNameDecoratorParams } from '@system-inc/type-graphql/helpers/decorators';
import { getMetadataStorage } from '@system-inc/type-graphql/metadata/getMetadataStorage';
import { type ClassType } from '@system-inc/type-graphql/typings/utils/ClassType';

import { type DescriptionOptions } from './types';

export type InputTypeOptions = DescriptionOptions;

export function InputType(): ClassDecorator;
export function InputType(options: InputTypeOptions): ClassDecorator;
export function InputType(
    name: string,
    options?: InputTypeOptions,
): ClassDecorator;
export function InputType(
    nameOrOptions?: string | InputTypeOptions,
    maybeOptions?: InputTypeOptions,
): ClassDecorator {
    const { name, options } = getNameDecoratorParams(
        nameOrOptions,
        maybeOptions,
    );
    return (target) => {
        getMetadataStorage().collectInputMetadata({
            name: name || target.name,
            // reflection boundary: decorator target is the class
            target: target as unknown as ClassType,
            description: options.description,
        });
    };
}
