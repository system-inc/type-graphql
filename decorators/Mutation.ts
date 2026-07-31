import { getTypeDecoratorParams } from '@system-inc/type-graphql/helpers/decorators';
import { getResolverMetadata } from '@system-inc/type-graphql/helpers/resolver-metadata';
import { getMetadataStorage } from '@system-inc/type-graphql/metadata/getMetadataStorage';

import { type AdvancedOptions, type ReturnTypeFunc } from './types';

export function Mutation(): MethodDecorator;
export function Mutation(options: AdvancedOptions): MethodDecorator;
export function Mutation(
    returnTypeFunc: ReturnTypeFunc,
    options?: AdvancedOptions,
): MethodDecorator;
export function Mutation(
    returnTypeFuncOrOptions?: ReturnTypeFunc | AdvancedOptions,
    maybeOptions?: AdvancedOptions,
): MethodDecorator {
    const { options, returnTypeFunc } = getTypeDecoratorParams(
        returnTypeFuncOrOptions,
        maybeOptions,
    );
    return (prototype, methodName) => {
        const metadata = getResolverMetadata(
            prototype,
            methodName,
            returnTypeFunc,
            options,
        );
        getMetadataStorage().collectMutationHandlerMetadata(metadata);
    };
}
