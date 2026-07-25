import { getMetadataStorage } from '@system-inc/type-graphql/metadata/getMetadataStorage';
import { type ClassType } from '@system-inc/type-graphql/typings/utils/ClassType';

export function ArgsType(): ClassDecorator {
    return (target) => {
        getMetadataStorage().collectArgsMetadata({
            name: target.name,
            // reflection boundary: decorator target is the class
            target: target as unknown as ClassType,
        });
    };
}
