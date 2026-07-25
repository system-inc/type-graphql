import {
    AuthenticationError,
    AuthorizationError,
} from '@system-inc/type-graphql/errors';
import {
    type AuthChecker,
    type AuthCheckerFn,
    type AuthCheckerInterface,
    type AuthMode,
} from '@system-inc/type-graphql/typings';
import { type MiddlewareFn } from '@system-inc/type-graphql/typings/middleware';
import { type IOCContainer } from '@system-inc/type-graphql/utils/container';

export function AuthMiddleware(
    authChecker: AuthChecker<object, unknown>,
    container: IOCContainer,
    authMode: AuthMode,
    roles: unknown[],
): MiddlewareFn {
    return async (action, next) => {
        let accessGranted: boolean;
        if (authChecker.prototype) {
            // the token is an AuthChecker class, so the resolved instance is
            // the auth-checker interface the call site knows
            const authCheckerInstance = (await container.getInstance(
                authChecker,
                action,
            )) as AuthCheckerInterface<object, unknown>;
            accessGranted = await authCheckerInstance.check(action, roles);
        } else {
            accessGranted = await (
                authChecker as AuthCheckerFn<object, unknown>
            )(action, roles);
        }

        if (!accessGranted) {
            if (authMode === 'null') {
                return null;
            }
            if (authMode === 'error') {
                throw roles.length === 0
                    ? new AuthenticationError()
                    : new AuthorizationError();
            }
        }
        return next();
    };
}
