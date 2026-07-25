import { type Constructor } from '@system-inc/type-graphql/typings/utils/Constructor';

export type ArrayElements<TArray extends readonly unknown[]> =
    TArray extends ReadonlyArray<infer TElement> ? TElement : never;

export type UnionFromClasses<
    TClassesArray extends readonly Constructor<object>[],
> = InstanceType<ArrayElements<TClassesArray>>;
