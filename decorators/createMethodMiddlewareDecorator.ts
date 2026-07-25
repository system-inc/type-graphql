import { type MiddlewareFn } from "@system-inc/type-graphql/typings/middleware";
import { UseMiddleware } from "./UseMiddleware";

export function createMethodMiddlewareDecorator<TContextType extends object = object>(
  resolver: MiddlewareFn<TContextType>,
): MethodDecorator {
  return UseMiddleware(resolver);
}
