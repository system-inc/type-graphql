import { MetadataStorage } from './metadata-storage';

declare global {
    var TypeGraphQLMetadataStorage: MetadataStorage;
}

function getGlobalVariable(): typeof globalThis {
    if (typeof globalThis !== 'undefined') {
        return globalThis;
    }
    return global;
}

export function getMetadataStorage(): MetadataStorage {
    const globalVariable = getGlobalVariable();

    if (!globalVariable.TypeGraphQLMetadataStorage) {
        globalVariable.TypeGraphQLMetadataStorage = new MetadataStorage();
    }

    return globalVariable.TypeGraphQLMetadataStorage;
}
