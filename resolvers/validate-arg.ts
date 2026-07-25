import { type TypeValue } from '@system-inc/type-graphql/decorators/types';
import { type ValidateSettings } from '@system-inc/type-graphql/schema/build-context';
import {
    type ResolverData,
    type ValidatorFn,
} from '@system-inc/type-graphql/typings';

export async function validateArg(
    argValue: unknown,
    argType: TypeValue,
    resolverData: ResolverData,
    _globalValidateSettings: ValidateSettings,
    _argValidateSettings: ValidateSettings | undefined,
    globalValidateFn: ValidatorFn | undefined,
    argValidateFn: ValidatorFn | undefined,
): Promise<unknown> {
    const validateFn = argValidateFn ?? globalValidateFn;
    if (typeof validateFn === 'function') {
        await validateFn(argValue, argType, resolverData);
    }
    return argValue;
}
