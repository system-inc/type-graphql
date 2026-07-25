import {
    type TypeOptions,
    type TypeValueThunk,
} from '@system-inc/type-graphql/decorators/types';
import { type ValidateSettings } from '@system-inc/type-graphql/schema/build-context';
import {
    type ResolverData,
    type ValidatorFn,
} from '@system-inc/type-graphql/typings';
import { type ClassType } from '@system-inc/type-graphql/typings/utils/ClassType';

export interface BasicParamMetadata {
    target: ClassType;
    methodName: string;
    index: number;
}

export type InfoParamMetadata = {
    kind: 'info';
} & BasicParamMetadata;

export type PubSubParamMetadata = {
    kind: 'pubSub';
    triggerKey?: string;
} & BasicParamMetadata;

export type ContextParamMetadata = {
    kind: 'context';
    propertyName: string | undefined;
} & BasicParamMetadata;

export type RootParamMetadata = {
    kind: 'root';
    propertyName: string | undefined;
    getType: TypeValueThunk | undefined;
} & BasicParamMetadata;

export type CommonArgMetadata = {
    getType: TypeValueThunk;
    typeOptions: TypeOptions;
    validateSettings: ValidateSettings | undefined;
    validateFn: ValidatorFn | undefined;
} & BasicParamMetadata;

export type ArgParamMetadata = {
    kind: 'arg';
    name: string;
    description: string | undefined;
    deprecationReason: string | undefined;
} & CommonArgMetadata;

export type ArgsParamMetadata = {
    kind: 'args';
} & CommonArgMetadata;

export interface CustomParamOptions {
    arg?: ArgParamMetadata;
}

export type CustomParamMetadata = {
    kind: 'custom';
    // Stored with the base `ResolverData` context. The decorator that populates
    // it narrows a generic `ParameterResolver<TContextType>` to this shape at the
    // one assignment site (createParameterDecorator), keeping this type honest
    // instead of opening it to `any`.
    resolver: (resolverData: ResolverData) => unknown;
    options: CustomParamOptions;
} & BasicParamMetadata;

export type ParamMetadata =
    | InfoParamMetadata
    | PubSubParamMetadata
    | ContextParamMetadata
    | RootParamMetadata
    | ArgParamMetadata
    | ArgsParamMetadata
    | CustomParamMetadata;
