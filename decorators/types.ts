import { type GraphQLScalarType } from 'graphql';

import { type ValidateSettings } from '@system-inc/type-graphql/schema/build-context';
import {
    type AbstractClassType,
    type ClassType,
    type Complexity,
    type MaybePromise,
    type SubscribeResolverData,
    type SubscriptionHandlerData,
    type TypeResolver,
    type ValidatorFn,
} from '@system-inc/type-graphql/typings';

export type RecursiveArray<TValue> = Array<RecursiveArray<TValue> | TValue>;

export type TypeValue = ClassType | GraphQLScalarType | object | symbol;
export type ReturnTypeFuncValue = TypeValue | RecursiveArray<TypeValue>;

export type TypeValueThunk = (type?: void) => TypeValue;
export type ClassTypeResolver = (of?: void) => ClassType;

export type ReturnTypeFunc = (returns?: void) => ReturnTypeFuncValue;

export type SubscriptionFilterFunc = (
    handlerData: SubscriptionHandlerData,
) => boolean | Promise<boolean>;

export type SubscriptionTopicsFunc = (
    resolverData: SubscribeResolverData,
) => string | string[];

export type SubscriptionSubscribeFunc = (
    resolverData: SubscribeResolverData,
) => MaybePromise<AsyncIterable<unknown>>;

export type SubscriptionTopicIdFunc = (
    resolverData: SubscribeResolverData,
) => unknown;

export interface DecoratorTypeOptions {
    nullable?: boolean | NullableListOptions;
    defaultValue?: unknown;
}

export type NullableListOptions = 'items' | 'itemsAndList';

export interface TypeOptions extends DecoratorTypeOptions {
    array?: boolean;
    arrayDepth?: number;
}
export interface DescriptionOptions {
    description?: string;
}
export interface DeprecationOptions {
    deprecationReason?: string;
}
export interface ValidateOptions {
    validate?: ValidateSettings;
    validateFn?: ValidatorFn;
}
export interface ComplexityOptions {
    complexity?: Complexity;
}
export interface SchemaNameOptions {
    name?: string;
}
export interface ImplementsClassOptions {
    // An interface's implemented target is frequently an abstract base class,
    // which lacks a callable `new` signature — so accept abstract classes too.
    implements?:
        ClassType | AbstractClassType | Array<ClassType | AbstractClassType>;
}
export interface ResolveTypeOptions<
    TSource = unknown,
    TContext extends object = object,
> {
    resolveType?: TypeResolver<TSource, TContext>;
}
export type BasicOptions = DecoratorTypeOptions & DescriptionOptions;
export type AdvancedOptions = BasicOptions &
    DeprecationOptions &
    SchemaNameOptions &
    ComplexityOptions;

export interface EnumConfig<TEnum extends object> {
    name: string;
    description?: string;
    valuesConfig?: EnumValuesConfig<TEnum>;
}
export type EnumValuesConfig<TEnum extends object> = Partial<
    Record<keyof TEnum, DescriptionOptions & DeprecationOptions>
>;

export type MethodAndPropDecorator = PropertyDecorator & MethodDecorator;

export type MethodPropClassDecorator = PropertyDecorator &
    MethodDecorator &
    ClassDecorator;
