import { type EnumValuesConfig } from '@system-inc/type-graphql/decorators/types';

export interface EnumMetadata {
    enumObj: object;
    name: string;
    description: string | undefined;
    valuesConfig: EnumValuesConfig<Record<string, unknown>>;
}
