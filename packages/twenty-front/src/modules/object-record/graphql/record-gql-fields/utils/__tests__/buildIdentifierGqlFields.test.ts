import { buildIdentifierGqlFields } from '@/object-record/graphql/record-gql-fields/utils/buildIdentifierGqlFields';

const buildObjectMetadata = (
  nameSingular: string,
): Parameters<typeof buildIdentifierGqlFields>[0] =>
  ({
    nameSingular,
    fields: [],
    labelIdentifierFieldMetadataId: null,
    imageIdentifierFieldMetadataId: null,
  }) as unknown as Parameters<typeof buildIdentifierGqlFields>[0];

describe('buildIdentifierGqlFields', () => {
  it('requests deletedAt for workspace members so deactivated owners can be marked', () => {
    expect(
      buildIdentifierGqlFields(buildObjectMetadata('workspaceMember')),
    ).toEqual({ id: true, deletedAt: true });
  });

  it('does not request deletedAt for other objects', () => {
    expect(buildIdentifierGqlFields(buildObjectMetadata('company'))).toEqual({
      id: true,
    });
  });
});
