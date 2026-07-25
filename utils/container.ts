import {
    type ClassType,
    type ResolverData,
} from '@system-inc/type-graphql/typings';

export type SupportedType<T> =
    ClassType<T & object> | ((...args: never[]) => T);

export interface ContainerType {
    get(someClass: object, resolverData: ResolverData): unknown;
}

export type ContainerGetter<TContext extends object> = (
    resolverData: ResolverData<TContext>,
) => ContainerType;

/**
 * Container to be used by this library for inversion control.
 * If container was not implicitly set then by default
 * container simply creates a new instance of the given class.
 */
class DefaultContainer {
    private instances: Array<{ type: object; object: unknown }> = [];

    get<T>(someClass: object): T {
        let instance = this.instances.find((it) => it.type === someClass);
        if (!instance) {
            instance = {
                type: someClass,
                object: new (someClass as ClassType)(),
            };
            this.instances.push(instance);
        }

        return instance.object as T;
    }
}

export class IOCContainer {
    private container: ContainerType | undefined;

    private containerGetter: ContainerGetter<object> | undefined;

    private defaultContainer = new DefaultContainer();

    constructor(
        iocContainerOrContainerGetter?: ContainerType | ContainerGetter<object>,
    ) {
        if (
            iocContainerOrContainerGetter &&
            'get' in iocContainerOrContainerGetter &&
            typeof iocContainerOrContainerGetter.get === 'function'
        ) {
            this.container = iocContainerOrContainerGetter;
        } else if (typeof iocContainerOrContainerGetter === 'function') {
            this.containerGetter = iocContainerOrContainerGetter;
        }
    }

    getInstance<T>(
        someClass: SupportedType<T>,
        resolverData: ResolverData,
    ): T | Promise<T>;
    // DI boundary: loosely-typed tokens (a bare class, or an fn-or-class union
    // such as `AuthChecker`) resolve to an instance whose shape only the call
    // site knows — so this returns `unknown` and each caller narrows to what it
    // knows, rather than leaking `any` across the codebase.
    getInstance(someClass: object, resolverData: ResolverData): unknown;
    getInstance<T>(
        someClass: object,
        resolverData: ResolverData,
    ): T | Promise<T> {
        const container = this.containerGetter
            ? this.containerGetter(resolverData)
            : this.container;
        if (!container) {
            return this.defaultContainer.get<T>(someClass);
        }
        return container.get(someClass, resolverData) as T | Promise<T>;
    }
}
