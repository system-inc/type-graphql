export type ParameterDecorator = (
    target: object,
    propertyKey: string | symbol, // Removed 'undefined' from TS 5.0
    parameterIndex: number,
) => void;
