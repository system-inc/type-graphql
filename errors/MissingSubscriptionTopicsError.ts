import { type ClassType } from '@system-inc/type-graphql/typings/utils/ClassType';

export class MissingSubscriptionTopicsError extends Error {
    constructor(target: ClassType, methodName: string) {
        super(
            `${target.name}#${methodName} subscription has no provided topics!`,
        );

        Object.setPrototypeOf(this, new.target.prototype);
    }
}
