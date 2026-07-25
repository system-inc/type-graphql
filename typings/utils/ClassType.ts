// Copied from 'type-fest' (https://github.com/sindresorhus/type-fest/blob/main/source/basic.d.ts)

import { type Constructor } from './Constructor';

/**
Matches a [`class`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes).
*/
// `any[]` (not `unknown[]`) is load-bearing here for the same constructor-variance
// reason as `Constructor`: it keeps `ClassType<T>` assignable from classes with
// arbitrary, specific constructor argument lists. Matches type-fest.
export type ClassType<
    T extends object = object,
    Arguments extends unknown[] = never[],
> = Constructor<T, Arguments> & {
    prototype: T;
};
