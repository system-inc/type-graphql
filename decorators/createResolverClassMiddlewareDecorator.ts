import { type MiddlewareFn } from "@system-inc/type-graphql/typings";
import { UseMiddleware } from "./UseMiddleware";

export function createResolverClassMiddlewareDecorator<TContextType extends object = object>(
  resolver: MiddlewareFn<TContextType>,
): ClassDecorator {
  return UseMiddleware(resolver);
}
