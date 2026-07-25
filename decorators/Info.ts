import { SymbolKeysNotSupportedError } from "@system-inc/type-graphql/errors";
import { getMetadataStorage } from "@system-inc/type-graphql/metadata/getMetadataStorage";
import { type ParameterDecorator } from "@system-inc/type-graphql/typings";

export function Info(): ParameterDecorator {
  return (prototype, propertyKey, parameterIndex) => {
    if (typeof propertyKey === "symbol") {
      throw new SymbolKeysNotSupportedError();
    }

    getMetadataStorage().collectHandlerParamMetadata({
      kind: "info",
      target: prototype.constructor,
      methodName: propertyKey,
      index: parameterIndex,
    });
  };
}
