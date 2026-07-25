import { type GraphQLScalarType } from 'graphql';

import {
    type AuthChecker,
    type AuthMode,
    type ClassType,
} from '@system-inc/type-graphql/typings';
import { type Middleware } from '@system-inc/type-graphql/typings/middleware';
import { type PubSub } from '@system-inc/type-graphql/typings/subscriptions';
import { type ValidatorFn } from '@system-inc/type-graphql/typings/ValidatorFn';
import {
    IOCContainer,
    type ContainerGetter,
    type ContainerType,
} from '@system-inc/type-graphql/utils/container';

export interface ScalarsTypeMap {
    type: ClassType;
    scalar: GraphQLScalarType;
}

export type ValidateSettings = boolean;

export interface BuildContextOptions {
    scalarsMap?: ScalarsTypeMap[];
    /**
     * Indicates if class-validator should be used to auto validate objects injected into params.
     * You can directly pass validator options to enable validator with a given options.
     */
    validate?: ValidateSettings;
    /**
     * Own validation function to check the args and inputs.
     */
    validateFn?: ValidatorFn;
    authChecker?: AuthChecker<object, unknown>;
    authMode?: AuthMode;
    pubSub?: PubSub;
    globalMiddlewares?: Array<Middleware>;
    container?: ContainerType | ContainerGetter<object>;
    /**
     * Default value for type decorators, like `@Field({ nullable: true })`
     */
    nullableByDefault?: boolean;
    /**
     * Disable inferring default values from property initializers, like `created = new Date();`
     */
    disableInferringDefaultValues?: boolean;
}

export abstract class BuildContext {
    static scalarsMaps: ScalarsTypeMap[];

    static validate: ValidateSettings;

    static validateFn?: ValidatorFn;

    static authChecker?: AuthChecker<object, unknown>;

    static authMode: AuthMode;

    static pubSub?: PubSub;

    static globalMiddlewares: Array<Middleware>;

    static container: IOCContainer;

    static nullableByDefault: boolean;

    static disableInferringDefaultValues: boolean;

    /**
     * Set static fields with current building context data
     */
    static create(options: BuildContextOptions) {
        if (options.scalarsMap !== undefined) {
            this.scalarsMaps = options.scalarsMap;
        }

        if (options.validate !== undefined) {
            this.validate = options.validate;
        }

        if (options.validateFn !== undefined) {
            this.validateFn = options.validateFn;
        }

        if (options.authChecker !== undefined) {
            this.authChecker = options.authChecker;
        }

        if (options.authMode !== undefined) {
            this.authMode = options.authMode;
        }

        if (options.pubSub !== undefined) {
            this.pubSub = options.pubSub;
        }

        if (options.globalMiddlewares) {
            this.globalMiddlewares = options.globalMiddlewares;
        }

        if (options.nullableByDefault !== undefined) {
            this.nullableByDefault = options.nullableByDefault;
        }

        if (options.disableInferringDefaultValues !== undefined) {
            this.disableInferringDefaultValues =
                options.disableInferringDefaultValues;
        }

        this.container = new IOCContainer(options.container);
    }

    /**
     * Restore default settings
     */
    static reset() {
        this.scalarsMaps = [];
        this.validate = false;
        this.validateFn = undefined;
        this.authChecker = undefined;
        this.authMode = 'error';
        this.pubSub = undefined;
        this.globalMiddlewares = [];
        this.container = new IOCContainer();
        this.nullableByDefault = false;
        this.disableInferringDefaultValues = false;
    }
}

// Initialize fields
BuildContext.reset();
