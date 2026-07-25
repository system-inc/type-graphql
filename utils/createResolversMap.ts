import {
    GraphQLEnumType,
    GraphQLInterfaceType,
    GraphQLObjectType,
    GraphQLScalarType,
    GraphQLUnionType,
    type GraphQLAbstractType,
    type GraphQLFieldMap,
    type GraphQLSchema,
    type GraphQLTypeResolver,
} from 'graphql';

import {
    type EnumResolver,
    type ResolverObject,
    type ResolversMap,
} from '@system-inc/type-graphql/typings';

function generateTypeResolver(
    abstractType: GraphQLAbstractType,
    schema: GraphQLSchema,
): GraphQLTypeResolver<unknown, unknown> {
    if (abstractType.resolveType) {
        return abstractType.resolveType;
    }

    const possibleObjectTypes = schema.getPossibleTypes(abstractType);
    return async (source, context, info) => {
        for (const objectType of possibleObjectTypes) {
            if (
                objectType.isTypeOf &&
                (await objectType.isTypeOf(source, context, info))
            ) {
                return objectType.name;
            }
        }
        return undefined;
    };
}

function generateFieldsResolvers(
    fields: GraphQLFieldMap<unknown, unknown>,
): ResolverObject {
    return Object.keys(fields).reduce<ResolverObject>(
        (fieldsMap, fieldName) => {
            const field = fields[fieldName];
            if (field.subscribe) {
                fieldsMap[fieldName] = {
                    subscribe: field.subscribe,
                    resolve: field.resolve,
                };
            } else if (field.resolve) {
                fieldsMap[fieldName] = field.resolve;
            }
            return fieldsMap;
        },
        {},
    );
}

export function createResolversMap(schema: GraphQLSchema): ResolversMap {
    const typeMap = schema.getTypeMap();
    return Object.keys(typeMap)
        .filter((typeName) => !typeName.startsWith('__'))
        .reduce<ResolversMap>((resolversMap, typeName) => {
            const type = typeMap[typeName];
            if (type instanceof GraphQLObjectType) {
                resolversMap[typeName] = {
                    ...(type.isTypeOf && {
                        __isTypeOf: type.isTypeOf,
                    }),
                    ...generateFieldsResolvers(type.getFields()),
                };
            }
            if (type instanceof GraphQLInterfaceType) {
                resolversMap[typeName] = {
                    __resolveType: generateTypeResolver(type, schema),
                    ...generateFieldsResolvers(type.getFields()),
                };
            }
            if (type instanceof GraphQLScalarType) {
                resolversMap[typeName] = type;
            }
            if (type instanceof GraphQLEnumType) {
                const enumValues = type.getValues();
                resolversMap[typeName] = enumValues.reduce<EnumResolver>(
                    (enumMap, { name, value }) => {
                        enumMap[name] = value;
                        return enumMap;
                    },
                    {},
                );
            }
            if (type instanceof GraphQLUnionType) {
                resolversMap[typeName] = {
                    __resolveType: generateTypeResolver(type, schema),
                };
            }
            return resolversMap;
        }, {});
}
