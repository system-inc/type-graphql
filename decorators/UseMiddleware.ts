import { SymbolKeysNotSupportedError } from "@system-inc/type-graphql/errors";
import { getArrayFromOverloadedRest } from "@system-inc/type-graphql/helpers/decorators";
import { getMetadataStorage } from "@system-inc/type-graphql/metadata/getMetadataStorage";
import { type Middleware } from "@system-inc/type-graphql/typings/middleware";
import { type MethodPropClassDecorator } from "./types";

export function UseMiddleware(middlewares: Array<Middleware<any>>): MethodPropClassDecorator;
export function UseMiddleware(...middlewares: Array<Middleware<any>>): MethodPropClassDecorator;
export function UseMiddleware(
  ...middlewaresOrMiddlewareArray: Array<Middleware<any> | Array<Middleware<any>>>
): MethodPropClassDecorator {
  const middlewares = getArrayFromOverloadedRest(middlewaresOrMiddlewareArray);

  return (
    target: Function | Object,
    propertyKey?: string | symbol,
    _descriptor?: TypedPropertyDescriptor<any>,
  ) => {
    if (propertyKey == null) {
      getMetadataStorage().collectResolverMiddlewareMetadata({
        target: target as Function,
        middlewares,
      });
      return;
    }

    if (typeof propertyKey === "symbol") {
      throw new SymbolKeysNotSupportedError();
    }

    getMetadataStorage().collectMiddlewareMetadata({
      target: target.constructor,
      fieldName: propertyKey,
      middlewares,
    });
  };
}
