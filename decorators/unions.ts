import { type UnionFromClasses } from "@system-inc/type-graphql/helpers/utils";
import { getMetadataStorage } from "@system-inc/type-graphql/metadata/getMetadataStorage";
import { type ClassType } from "@system-inc/type-graphql/typings";
import { type ResolveTypeOptions } from "./types";

export type UnionTypeConfig<TClassTypes extends readonly ClassType[]> = {
  name: string;
  description?: string;
  types: () => TClassTypes;
} & ResolveTypeOptions<UnionFromClasses<TClassTypes>>;

export function createUnionType<T extends readonly ClassType[]>(
  config: UnionTypeConfig<T>,
): UnionFromClasses<T>;
export function createUnionType({
  name,
  description,
  types,
  resolveType,
}: UnionTypeConfig<ClassType[]>): any {
  const unionMetadataSymbol = getMetadataStorage().collectUnionMetadata({
    name,
    description,
    getClassTypes: types,
    resolveType,
  });
  return unionMetadataSymbol;
}
