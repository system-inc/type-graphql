import {
    GraphQLBoolean,
    GraphQLFloat,
    GraphQLList,
    GraphQLNonNull,
    GraphQLScalarType,
    GraphQLString,
    type GraphQLType,
} from 'graphql';

import {
    type TypeOptions,
    type TypeValue,
} from '@system-inc/type-graphql/decorators/types';
import { WrongNullableListOptionError } from '@system-inc/type-graphql/errors';
import { GraphQLISODateTime } from '@system-inc/type-graphql/scalars';
import { BuildContext } from '@system-inc/type-graphql/schema/build-context';
import { type Constructor } from '@system-inc/type-graphql/typings/utils/Constructor';

function wrapTypeInNestedList(
    targetType: GraphQLType,
    depth: number,
    nullable: boolean,
): GraphQLList<GraphQLType> {
    const targetTypeNonNull = nullable
        ? targetType
        : new GraphQLNonNull(targetType);

    if (depth === 0) {
        return targetType as GraphQLList<GraphQLType>;
    }
    return wrapTypeInNestedList(
        new GraphQLList(targetTypeNonNull),
        depth - 1,
        nullable,
    );
}

export function convertTypeIfScalar(
    type: unknown,
): GraphQLScalarType | undefined {
    if (type instanceof GraphQLScalarType) {
        return type;
    }
    const scalarMap = BuildContext.scalarsMaps.find((it) => it.type === type);
    if (scalarMap) {
        return scalarMap.scalar;
    }

    switch (type) {
        case String:
            return GraphQLString;
        case Boolean:
            return GraphQLBoolean;
        case Number:
            return GraphQLFloat;
        case Date:
            return GraphQLISODateTime;
        default:
            return undefined;
    }
}

export function wrapWithTypeOptions<T extends GraphQLType>(
    target: { name: string },
    propertyName: string,
    type: T,
    typeOptions: TypeOptions,
    nullableByDefault: boolean,
): T {
    if (
        !typeOptions.array &&
        (typeOptions.nullable === 'items' ||
            typeOptions.nullable === 'itemsAndList')
    ) {
        throw new WrongNullableListOptionError(
            target.name,
            propertyName,
            typeOptions.nullable,
        );
    }

    let gqlType: GraphQLType = type;

    if (typeOptions.array) {
        const isNullableArray =
            typeOptions.nullable === 'items' ||
            typeOptions.nullable === 'itemsAndList' ||
            (typeOptions.nullable === undefined && nullableByDefault === true);
        gqlType = wrapTypeInNestedList(
            gqlType,
            typeOptions.arrayDepth!,
            isNullableArray,
        );
    }

    if (
        typeOptions.nullable === false ||
        (typeOptions.nullable === undefined && nullableByDefault === false) ||
        typeOptions.nullable === 'items'
    ) {
        gqlType = new GraphQLNonNull(gqlType);
    }

    return gqlType as T;
}

const simpleTypes: Constructor<object>[] = [
    String,
    Boolean,
    Number,
    Date,
    Array,
    Promise,
];
export function convertToType(
    Target: TypeValue,
    data?: object,
): object | undefined {
    // skip converting undefined and null
    if (data == null) {
        return data;
    }
    // skip converting scalars (object scalar mostly)
    if (Target instanceof GraphQLScalarType) {
        return data;
    }
    // skip converting simple types
    if (simpleTypes.includes(data.constructor as Constructor<object>)) {
        return data;
    }
    // skip converting already converted types
    if (data instanceof (Target as Constructor<object>)) {
        return data;
    }
    // convert array to instances
    if (Array.isArray(data)) {
        return data.map((item) => convertToType(Target, item));
    }

    return Object.assign(new (Target as Constructor<object>)(), data);
}

export function getEnumValuesMap<T extends object>(enumObject: T) {
    const enumKeys = Object.keys(enumObject).filter((key) =>
        Number.isNaN(parseInt(key, 10)),
    );
    const enumMap = enumKeys.reduce<Record<string, T[keyof T]>>((map, key) => {
        map[key] = enumObject[key as keyof T];
        return map;
    }, {});
    return enumMap;
}
