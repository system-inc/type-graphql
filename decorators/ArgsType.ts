import { getMetadataStorage } from "@system-inc/type-graphql/metadata/getMetadataStorage";

export function ArgsType(): ClassDecorator {
  return target => {
    getMetadataStorage().collectArgsMetadata({
      name: target.name,
      target,
    });
  };
}
