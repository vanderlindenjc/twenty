import { Command } from 'nest-commander';
import { TWENTY_STANDARD_APPLICATION_UNIVERSAL_IDENTIFIER } from 'twenty-shared/application';
import { STANDARD_OBJECTS } from 'twenty-shared/metadata';
import { isDefined, isNonEmptyArray } from 'twenty-shared/utils';

import { ProvisionedWorkspaceCommandRunner } from 'src/database/commands/command-runners/provisioned-workspace.command-runner';
import { WorkspaceIteratorService } from 'src/database/commands/command-runners/workspace-iterator.service';
import { type RunOnWorkspaceArgs } from 'src/database/commands/command-runners/workspace.command-runner';
import { getStandardFlatEntitiesToCreateOrThrow } from 'src/database/commands/upgrade-version-command/2-10/utils/get-standard-flat-entities-to-create-or-throw.util';
import { ApplicationService } from 'src/engine/core-modules/application/application.service';
import { RegisteredWorkspaceCommand } from 'src/engine/core-modules/upgrade/decorators/registered-workspace-command.decorator';
import { type FlatFieldMetadataOption } from 'src/engine/metadata-modules/flat-field-metadata-option/types/flat-field-metadata-option.type';
import { type FlatFieldMetadata } from 'src/engine/metadata-modules/flat-field-metadata/types/flat-field-metadata.type';
import { WorkspaceCacheService } from 'src/engine/workspace-cache/services/workspace-cache.service';
import { computeTwentyStandardApplicationAllFlatEntityMaps } from 'src/engine/workspace-manager/twenty-standard-application/utils/twenty-standard-application-all-flat-entity-maps.constant';
import { WorkspaceMigrationBuilderException } from 'src/engine/workspace-manager/workspace-migration/exceptions/workspace-migration-builder-exception';
import { WorkspaceMigrationValidateBuildAndRunService } from 'src/engine/workspace-manager/workspace-migration/services/workspace-migration-validate-build-and-run-service';

const DIALER_FIELD_UNIVERSAL_IDENTIFIERS = [
  STANDARD_OBJECTS.call.fields.notes,
  STANDARD_OBJECTS.call.fields.talkDurationSeconds,
  STANDARD_OBJECTS.call.fields.endReason,
  STANDARD_OBJECTS.call.fields.tags,
  STANDARD_OBJECTS.call.fields.provider,
  STANDARD_OBJECTS.callRecording.fields.sentiment,
  STANDARD_OBJECTS.callRecording.fields.language,
].map(({ universalIdentifier }) => universalIdentifier);

@RegisteredWorkspaceCommand('2.73.0', 1797299765046)
@Command({
  name: 'upgrade:2-73:add-dialer-call-fields',
  description: 'Add dialer fields to calls and call recordings',
})
export class AddDialerCallFieldsCommand extends ProvisionedWorkspaceCommandRunner {
  constructor(
    protected readonly workspaceIteratorService: WorkspaceIteratorService,
    private readonly applicationService: ApplicationService,
    private readonly workspaceCacheService: WorkspaceCacheService,
    private readonly workspaceMigrationValidateBuildAndRunService: WorkspaceMigrationValidateBuildAndRunService,
  ) {
    super(workspaceIteratorService);
  }

  override async runOnWorkspace({
    workspaceId,
    options,
  }: RunOnWorkspaceArgs): Promise<void> {
    const {
      flatObjectMetadataMaps,
      flatFieldMetadataMaps,
      flatFieldMetadataOptionMaps,
    } = await this.workspaceCacheService.getOrRecompute(workspaceId, [
      'flatObjectMetadataMaps',
      'flatFieldMetadataMaps',
      'flatFieldMetadataOptionMaps',
    ]);

    const hasCallObjects = [
      STANDARD_OBJECTS.call.universalIdentifier,
      STANDARD_OBJECTS.callRecording.universalIdentifier,
    ].every((universalIdentifier) =>
      isDefined(flatObjectMetadataMaps.byUniversalIdentifier[universalIdentifier]),
    );

    if (!hasCallObjects) {
      return;
    }

    if (options.dryRun) {
      this.logger.log(
        `[DRY RUN] Workspace ${workspaceId}: add dialer call fields`,
      );

      return;
    }

    const { twentyStandardFlatApplication } =
      await this.applicationService.findWorkspaceTwentyStandardAndCustomApplicationOrThrow(
        { workspaceId },
      );
    const { allFlatEntityMaps: standardAllFlatEntityMaps } =
      computeTwentyStandardApplicationAllFlatEntityMaps({
        now: new Date().toISOString(),
        workspaceId,
        twentyStandardApplicationId: twentyStandardFlatApplication.id,
      });

    const existingFieldKeys = new Set(
      Object.values(flatFieldMetadataMaps.byUniversalIdentifier)
        .filter(isDefined)
        .map(
          (flatFieldMetadata) =>
            `${flatFieldMetadata.objectMetadataUniversalIdentifier}:${flatFieldMetadata.name}`,
        ),
    );

    const fieldsToCreate = getStandardFlatEntitiesToCreateOrThrow<FlatFieldMetadata>(
      {
        standardFlatEntityMaps: standardAllFlatEntityMaps.flatFieldMetadataMaps,
        existingFlatEntityMaps: flatFieldMetadataMaps,
        universalIdentifiers: DIALER_FIELD_UNIVERSAL_IDENTIFIERS,
      },
    ).filter((flatFieldMetadata) => {
      const isNameTaken = existingFieldKeys.has(
        `${flatFieldMetadata.objectMetadataUniversalIdentifier}:${flatFieldMetadata.name}`,
      );

      if (isNameTaken) {
        this.logger.warn(
          `Workspace ${workspaceId}: skipping standard field ${flatFieldMetadata.name}, a custom field already uses that name`,
        );
      }

      return !isNameTaken;
    });

    if (!isNonEmptyArray(fieldsToCreate)) {
      return;
    }

    const fieldUniversalIdentifiersToCreate = new Set(
      fieldsToCreate.map(({ universalIdentifier }) => universalIdentifier),
    );
    const optionUniversalIdentifiers = Object.values(
      standardAllFlatEntityMaps.flatFieldMetadataOptionMaps
        .byUniversalIdentifier,
    )
      .filter(isDefined)
      .filter(({ fieldMetadataUniversalIdentifier }) =>
        fieldUniversalIdentifiersToCreate.has(fieldMetadataUniversalIdentifier),
      )
      .map(({ universalIdentifier }) => universalIdentifier);

    const result =
      await this.workspaceMigrationValidateBuildAndRunService.validateBuildAndRunLegacyWorkspaceMigration(
        {
          shouldDeferActions: false,
          workspaceId,
          isSystemBuild: true,
          applicationUniversalIdentifier:
            TWENTY_STANDARD_APPLICATION_UNIVERSAL_IDENTIFIER,
          allFlatEntityOperationByMetadataName: {
            fieldMetadata: {
              flatEntityToCreate: fieldsToCreate,
              flatEntityToDelete: [],
              flatEntityToUpdate: [],
            },
            fieldMetadataOption: {
              flatEntityToCreate:
                getStandardFlatEntitiesToCreateOrThrow<FlatFieldMetadataOption>(
                  {
                    standardFlatEntityMaps:
                      standardAllFlatEntityMaps.flatFieldMetadataOptionMaps,
                    existingFlatEntityMaps: flatFieldMetadataOptionMaps,
                    universalIdentifiers: optionUniversalIdentifiers,
                  },
                ),
              flatEntityToDelete: [],
              flatEntityToUpdate: [],
            },
          },
        },
      );

    if (result.status === 'fail') {
      throw new WorkspaceMigrationBuilderException(
        result,
        `Failed to add dialer call fields for workspace ${workspaceId}`,
      );
    }
  }
}
