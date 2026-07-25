/**
Matches an [`abstract class`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes#abstract_methods),
whose constructor cannot be invoked directly. Used where a class reference may be
abstract — e.g. the `implements` target of an interface type, which is frequently
an abstract base class.
*/
export type AbstractClassType<
    T extends object = object,
    Arguments extends unknown[] = never[],
> = (abstract new (...arguments_: Arguments) => T) & {
    prototype: T;
};
