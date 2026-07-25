import { type Constructor } from '@system-inc/type-graphql/typings/utils/Constructor';

export const allowedTypes: Constructor<object>[] = [
    String,
    Number,
    Date,
    Boolean,
];
export const bannedTypes: Constructor<object>[] = [
    Promise,
    Array,
    Object,
    Function,
];
