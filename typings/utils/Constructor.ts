// Copied from 'type-fest' (https://github.com/sindresorhus/type-fest/blob/main/source/basic.d.ts)

/**
Matches a [`class` constructor](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes).
*/
// `any[]` (not `unknown[]`) is load-bearing here: it lets `Constructor<T>` stay
// assignable from constructors with arbitrary, specific argument lists
// (contravariance). Narrowing to `unknown[]` would break that. Matches type-fest.
export type Constructor<
    T extends object,
    Arguments extends unknown[] = never[],
> = new (...arguments_: Arguments) => T;
