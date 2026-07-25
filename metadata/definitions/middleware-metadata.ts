import { type Middleware } from "@system-inc/type-graphql/typings/middleware";

export interface MiddlewareMetadata {
  target: Function;
  fieldName: string;
  middlewares: Array<Middleware<any>>;
}

export type ResolverMiddlewareMetadata = Omit<MiddlewareMetadata, "fieldName">;
