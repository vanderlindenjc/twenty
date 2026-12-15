import { msg } from '@lingui/core/macro';
import { i18nLabel } from 'src/engine/workspace-manager/twenty-standard-application/utils/i18n-label.util';
import { STANDARD_OBJECTS } from 'twenty-shared/metadata';
import {
  DateDisplayFormat,
  FieldMetadataType,
  RelationType,
} from 'twenty-shared/types';

import { type FlatFieldMetadata } from 'src/engine/metadata-modules/flat-field-metadata/types/flat-field-metadata.type';
import { type AllStandardObjectFieldName } from 'src/engine/workspace-manager/twenty-standard-application/types/all-standard-object-field-name.type';
import {
  type CreateStandardFieldArgs,
  createStandardFieldFlatMetadata,
} from 'src/engine/workspace-manager/twenty-standard-application/utils/field-metadata/create-standard-field-flat-metadata.util';
import { createStandardRelationFieldFlatMetadata } from 'src/engine/workspace-manager/twenty-standard-application/utils/field-metadata/create-standard-relation-field-flat-metadata.util';

export const buildCallStandardFlatFieldMetadatas = ({
  now,
  objectName,
  workspaceId,
  standardObjectMetadataRelatedEntityIds,
  dependencyFlatEntityMaps,
  twentyStandardApplicationId,
}: Omit<CreateStandardFieldArgs<'call', FieldMetadataType>, 'context'>): Record<
  AllStandardObjectFieldName<'call'>,
  FlatFieldMetadata
> => ({
  id: createStandardFieldFlatMetadata({
    objectName,
    workspaceId,
    context: {
      fieldName: 'id',
      type: FieldMetadataType.UUID,
      label: i18nLabel(msg({ message: `ID`, context: 'fieldMetadata.label' })),
      description: i18nLabel(
        msg({ message: `ID`, context: 'fieldMetadata.description' }),
      ),
      icon: 'Icon123',
      isSystem: true,
      isNullable: false,
      isUIEditable: false,
      defaultValue: 'uuid',
    },
    standardObjectMetadataRelatedEntityIds,
    dependencyFlatEntityMaps,
    twentyStandardApplicationId,
    now,
  }),
  createdAt: createStandardFieldFlatMetadata({
    objectName,
    workspaceId,
    context: {
      fieldName: 'createdAt',
      type: FieldMetadataType.DATE_TIME,
      label: i18nLabel(
        msg({ message: `Creation date`, context: 'fieldMetadata.label' }),
      ),
      description: i18nLabel(
        msg({ message: `Creation date`, context: 'fieldMetadata.description' }),
      ),
      icon: 'IconCalendar',
      isSystem: true,
      isNullable: false,
      isUIEditable: false,
      defaultValue: 'now',
      settings: { displayFormat: DateDisplayFormat.RELATIVE },
    },
    standardObjectMetadataRelatedEntityIds,
    dependencyFlatEntityMaps,
    twentyStandardApplicationId,
    now,
  }),
  updatedAt: createStandardFieldFlatMetadata({
    objectName,
    workspaceId,
    context: {
      fieldName: 'updatedAt',
      type: FieldMetadataType.DATE_TIME,
      label: i18nLabel(
        msg({ message: `Last update`, context: 'fieldMetadata.label' }),
      ),
      description: i18nLabel(
        msg({
          message: `Last time the record was changed`,
          context: 'fieldMetadata.description',
        }),
      ),
      icon: 'IconCalendarClock',
      isSystem: true,
      isNullable: false,
      isUIEditable: false,
      defaultValue: 'now',
      settings: { displayFormat: DateDisplayFormat.RELATIVE },
    },
    standardObjectMetadataRelatedEntityIds,
    dependencyFlatEntityMaps,
    twentyStandardApplicationId,
    now,
  }),
  deletedAt: createStandardFieldFlatMetadata({
    objectName,
    workspaceId,
    context: {
      fieldName: 'deletedAt',
      type: FieldMetadataType.DATE_TIME,
      label: i18nLabel(
        msg({ message: `Deleted at`, context: 'fieldMetadata.label' }),
      ),
      description: i18nLabel(
        msg({
          message: `Date when the record was deleted`,
          context: 'fieldMetadata.description',
        }),
      ),
      icon: 'IconCalendarMinus',
      isSystem: true,
      isNullable: true,
      isUIEditable: false,
      settings: { displayFormat: DateDisplayFormat.RELATIVE },
    },
    standardObjectMetadataRelatedEntityIds,
    dependencyFlatEntityMaps,
    twentyStandardApplicationId,
    now,
  }),
  title: createStandardFieldFlatMetadata({
    objectName,
    workspaceId,
    context: {
      fieldName: 'title',
      type: FieldMetadataType.TEXT,
      label: i18nLabel(
        msg({ message: `Title`, context: 'fieldMetadata.label' }),
      ),
      description: i18nLabel(
        msg({ message: `Call title`, context: 'fieldMetadata.description' }),
      ),
      icon: 'IconNotes',
      isNullable: true,
      isUIEditable: false,
    },
    standardObjectMetadataRelatedEntityIds,
    dependencyFlatEntityMaps,
    twentyStandardApplicationId,
    now,
  }),
  direction: createStandardFieldFlatMetadata({
    objectName,
    workspaceId,
    context: {
      fieldName: 'direction',
      type: FieldMetadataType.SELECT,
      label: i18nLabel(
        msg({ message: `Direction`, context: 'fieldMetadata.label' }),
      ),
      description: i18nLabel(
        msg({
          message: `Whether the call was received or placed`,
          context: 'fieldMetadata.description',
        }),
      ),
      icon: 'IconArrowsLeftRight',
      isNullable: false,
      isUIEditable: false,
      defaultValue: "'INBOUND'",
      options: [
        {
          id: 'd9917057-8b32-4a01-b002-9ee1f31c9db7',
          value: 'INBOUND',
          label: i18nLabel(
            msg({ message: `Inbound`, context: 'fieldMetadata.label' }),
          ),
          position: 0,
          color: 'blue',
        },
        {
          id: 'ea5aed21-d68b-461e-acfc-3ed5608fb4f2',
          value: 'OUTBOUND',
          label: i18nLabel(
            msg({ message: `Outbound`, context: 'fieldMetadata.label' }),
          ),
          position: 1,
          color: 'green',
        },
      ],
    },
    standardObjectMetadataRelatedEntityIds,
    dependencyFlatEntityMaps,
    twentyStandardApplicationId,
    now,
  }),
  status: createStandardFieldFlatMetadata({
    objectName,
    workspaceId,
    context: {
      fieldName: 'status',
      type: FieldMetadataType.SELECT,
      label: i18nLabel(
        msg({ message: `Status`, context: 'fieldMetadata.label' }),
      ),
      description: i18nLabel(
        msg({
          message: `What happened on the line`,
          context: 'fieldMetadata.description',
        }),
      ),
      icon: 'IconProgress',
      isNullable: false,
      isUIEditable: false,
      defaultValue: "'RINGING'",
      options: [
        {
          id: '8865fba5-eabc-4a6f-b3b5-feb3feac7b1b',
          value: 'RINGING',
          label: i18nLabel(
            msg({ message: `Ringing`, context: 'fieldMetadata.label' }),
          ),
          position: 0,
          color: 'sky',
        },
        {
          id: 'a540c397-7f4e-43d2-91a8-fa621a2ba93c',
          value: 'IN_PROGRESS',
          label: i18nLabel(
            msg({ message: `In progress`, context: 'fieldMetadata.label' }),
          ),
          position: 1,
          color: 'blue',
        },
        {
          id: '58ea1ffd-d749-42f7-aaf7-af12cd3d0322',
          value: 'ANSWERED',
          label: i18nLabel(
            msg({ message: `Answered`, context: 'fieldMetadata.label' }),
          ),
          position: 2,
          color: 'green',
        },
        {
          id: '46bd4e78-244b-45d2-8520-d620aa93600c',
          value: 'NO_ANSWER',
          label: i18nLabel(
            msg({ message: `No answer`, context: 'fieldMetadata.label' }),
          ),
          position: 3,
          color: 'orange',
        },
        {
          id: 'a76127df-ef96-4c44-abbc-86d8f759b76a',
          value: 'BUSY',
          label: i18nLabel(
            msg({ message: `Busy`, context: 'fieldMetadata.label' }),
          ),
          position: 4,
          color: 'yellow',
        },
        {
          id: '48c35774-3ef0-4f9b-bf2a-14cabcb8fbd9',
          value: 'VOICEMAIL',
          label: i18nLabel(
            msg({ message: `Voicemail`, context: 'fieldMetadata.label' }),
          ),
          position: 5,
          color: 'purple',
        },
        {
          id: '379a3f25-ec46-44db-9641-ae12ca5d988c',
          value: 'FAILED',
          label: i18nLabel(
            msg({ message: `Failed`, context: 'fieldMetadata.label' }),
          ),
          position: 6,
          color: 'gray',
        },
      ],
    },
    standardObjectMetadataRelatedEntityIds,
    dependencyFlatEntityMaps,
    twentyStandardApplicationId,
    now,
  }),
  outcome: createStandardFieldFlatMetadata({
    objectName,
    workspaceId,
    context: {
      fieldName: 'outcome',
      type: FieldMetadataType.SELECT,
      label: i18nLabel(
        msg({ message: `Outcome`, context: 'fieldMetadata.label' }),
      ),
      description: i18nLabel(
        msg({
          message: `What the call achieved`,
          context: 'fieldMetadata.description',
        }),
      ),
      icon: 'IconTargetArrow',
      isNullable: true,
      options: [
        {
          id: 'e17dbd80-db64-4f9e-b68d-cb8122ca8d0a',
          value: 'INTERESTED',
          label: i18nLabel(
            msg({ message: `Interested`, context: 'fieldMetadata.label' }),
          ),
          position: 0,
          color: 'green',
        },
        {
          id: '4e2c8d6c-3ae8-4db5-a074-e6fb08e232e6',
          value: 'NOT_INTERESTED',
          label: i18nLabel(
            msg({ message: `Not interested`, context: 'fieldMetadata.label' }),
          ),
          position: 1,
          color: 'red',
        },
        {
          id: '95f16855-a285-43b7-ba63-51be6d31f102',
          value: 'CALLBACK_REQUESTED',
          label: i18nLabel(
            msg({
              message: `Callback requested`,
              context: 'fieldMetadata.label',
            }),
          ),
          position: 2,
          color: 'orange',
        },
        {
          id: 'c59939b9-2411-4459-8f78-5b385a21d0b8',
          value: 'MEETING_BOOKED',
          label: i18nLabel(
            msg({ message: `Meeting booked`, context: 'fieldMetadata.label' }),
          ),
          position: 3,
          color: 'blue',
        },
        {
          id: 'cc29eb62-4891-4b11-8b7e-cc65c7cc13ad',
          value: 'WRONG_NUMBER',
          label: i18nLabel(
            msg({ message: `Wrong number`, context: 'fieldMetadata.label' }),
          ),
          position: 4,
          color: 'gray',
        },
      ],
    },
    standardObjectMetadataRelatedEntityIds,
    dependencyFlatEntityMaps,
    twentyStandardApplicationId,
    now,
  }),
  startedAt: createStandardFieldFlatMetadata({
    objectName,
    workspaceId,
    context: {
      fieldName: 'startedAt',
      type: FieldMetadataType.DATE_TIME,
      label: i18nLabel(
        msg({ message: `Started At`, context: 'fieldMetadata.label' }),
      ),
      description: i18nLabel(
        msg({
          message: `When the call started`,
          context: 'fieldMetadata.description',
        }),
      ),
      icon: 'IconCalendarClock',
      isNullable: true,
      isUIEditable: false,
    },
    standardObjectMetadataRelatedEntityIds,
    dependencyFlatEntityMaps,
    twentyStandardApplicationId,
    now,
  }),
  answeredAt: createStandardFieldFlatMetadata({
    objectName,
    workspaceId,
    context: {
      fieldName: 'answeredAt',
      type: FieldMetadataType.DATE_TIME,
      label: i18nLabel(
        msg({ message: `Answered At`, context: 'fieldMetadata.label' }),
      ),
      description: i18nLabel(
        msg({
          message: `When the call was picked up`,
          context: 'fieldMetadata.description',
        }),
      ),
      icon: 'IconCalendarClock',
      isNullable: true,
      isUIEditable: false,
    },
    standardObjectMetadataRelatedEntityIds,
    dependencyFlatEntityMaps,
    twentyStandardApplicationId,
    now,
  }),
  endedAt: createStandardFieldFlatMetadata({
    objectName,
    workspaceId,
    context: {
      fieldName: 'endedAt',
      type: FieldMetadataType.DATE_TIME,
      label: i18nLabel(
        msg({ message: `Ended At`, context: 'fieldMetadata.label' }),
      ),
      description: i18nLabel(
        msg({
          message: `When the call ended`,
          context: 'fieldMetadata.description',
        }),
      ),
      icon: 'IconCalendarClock',
      isNullable: true,
      isUIEditable: false,
    },
    standardObjectMetadataRelatedEntityIds,
    dependencyFlatEntityMaps,
    twentyStandardApplicationId,
    now,
  }),
  externalId: createStandardFieldFlatMetadata({
    objectName,
    workspaceId,
    context: {
      fieldName: 'externalId',
      type: FieldMetadataType.TEXT,
      label: i18nLabel(
        msg({ message: `External ID`, context: 'fieldMetadata.label' }),
      ),
      description: i18nLabel(
        msg({
          message: `Source app call id`,
          context: 'fieldMetadata.description',
        }),
      ),
      icon: 'IconId',
      isNullable: true,
      isUIEditable: false,
    },
    standardObjectMetadataRelatedEntityIds,
    dependencyFlatEntityMaps,
    twentyStandardApplicationId,
    now,
  }),
  applicationId: createStandardFieldFlatMetadata({
    objectName,
    workspaceId,
    context: {
      fieldName: 'applicationId',
      type: FieldMetadataType.UUID,
      label: i18nLabel(
        msg({ message: `Application ID`, context: 'fieldMetadata.label' }),
      ),
      description: i18nLabel(
        msg({
          message: `Installed source app that wrote this call`,
          context: 'fieldMetadata.description',
        }),
      ),
      icon: 'IconApps',
      isNullable: true,
      isUIEditable: false,
    },
    standardObjectMetadataRelatedEntityIds,
    dependencyFlatEntityMaps,
    twentyStandardApplicationId,
    now,
  }),
  notes: createStandardFieldFlatMetadata({
    objectName,
    workspaceId,
    context: {
      fieldName: 'notes',
      type: FieldMetadataType.RICH_TEXT,
      label: i18nLabel(
        msg({ message: `Notes`, context: 'fieldMetadata.label' }),
      ),
      description: i18nLabel(
        msg({
          message: `Notes taken by the caller`,
          context: 'fieldMetadata.description',
        }),
      ),
      icon: 'IconNotes',
      isNullable: true,
    },
    standardObjectMetadataRelatedEntityIds,
    dependencyFlatEntityMaps,
    twentyStandardApplicationId,
    now,
  }),
  talkDurationSeconds: createStandardFieldFlatMetadata({
    objectName,
    workspaceId,
    context: {
      fieldName: 'talkDurationSeconds',
      type: FieldMetadataType.NUMBER,
      label: i18nLabel(
        msg({ message: `Talk Duration`, context: 'fieldMetadata.label' }),
      ),
      description: i18nLabel(
        msg({
          message: `Seconds spent talking, as reported by the source app`,
          context: 'fieldMetadata.description',
        }),
      ),
      icon: 'IconClock',
      isNullable: true,
      isUIEditable: false,
    },
    standardObjectMetadataRelatedEntityIds,
    dependencyFlatEntityMaps,
    twentyStandardApplicationId,
    now,
  }),
  endReason: createStandardFieldFlatMetadata({
    objectName,
    workspaceId,
    context: {
      fieldName: 'endReason',
      type: FieldMetadataType.SELECT,
      label: i18nLabel(
        msg({ message: `End Reason`, context: 'fieldMetadata.label' }),
      ),
      description: i18nLabel(
        msg({
          message: `Why the call ended`,
          context: 'fieldMetadata.description',
        }),
      ),
      icon: 'IconPhoneOff',
      isNullable: true,
      isUIEditable: false,
      options: [
        {
          id: '841630d8-e17a-46eb-908e-e147bf6cdf14',
          value: 'CALLER_HUNG_UP',
          label: i18nLabel(
            msg({ message: `Caller hung up`, context: 'fieldMetadata.label' }),
          ),
          position: 0,
          color: 'blue',
        },
        {
          id: '3f1212b0-9a19-428a-b7ad-2848a369005d',
          value: 'AGENT_HUNG_UP',
          label: i18nLabel(
            msg({ message: `Agent hung up`, context: 'fieldMetadata.label' }),
          ),
          position: 1,
          color: 'green',
        },
        {
          id: '30e8044d-a92b-4d45-8f82-b502d3b04184',
          value: 'NO_AGENT_AVAILABLE',
          label: i18nLabel(
            msg({
              message: `No agent available`,
              context: 'fieldMetadata.label',
            }),
          ),
          position: 2,
          color: 'orange',
        },
        {
          id: 'fdc41fde-b27e-48a9-a5da-97fdcf5bdb21',
          value: 'AGENTS_DID_NOT_ANSWER',
          label: i18nLabel(
            msg({
              message: `Agents did not answer`,
              context: 'fieldMetadata.label',
            }),
          ),
          position: 3,
          color: 'amber',
        },
        {
          id: '24422926-d60d-4a32-bc90-fd8d6fd1b1c4',
          value: 'OUT_OF_HOURS',
          label: i18nLabel(
            msg({ message: `Out of hours`, context: 'fieldMetadata.label' }),
          ),
          position: 4,
          color: 'yellow',
        },
        {
          id: '9ae68d22-0c80-4f4a-8c5c-d2537c4c51ce',
          value: 'ABANDONED_IN_IVR',
          label: i18nLabel(
            msg({
              message: `Abandoned in IVR`,
              context: 'fieldMetadata.label',
            }),
          ),
          position: 5,
          color: 'red',
        },
        {
          id: '8824fc61-a85d-4fa7-8a9b-fc21476c563f',
          value: 'SHORT_ABANDONED',
          label: i18nLabel(
            msg({
              message: `Short abandoned`,
              context: 'fieldMetadata.label',
            }),
          ),
          position: 6,
          color: 'pink',
        },
        {
          id: '5ea489a9-e74e-45e9-ba41-5343d06b96e0',
          value: 'TRANSFERRED',
          label: i18nLabel(
            msg({ message: `Transferred`, context: 'fieldMetadata.label' }),
          ),
          position: 7,
          color: 'purple',
        },
        {
          id: 'ea7274fe-e1b7-4fd1-a4e7-f975d4730cf0',
          value: 'OTHER',
          label: i18nLabel(
            msg({ message: `Other`, context: 'fieldMetadata.label' }),
          ),
          position: 8,
          color: 'gray',
        },
      ],
    },
    standardObjectMetadataRelatedEntityIds,
    dependencyFlatEntityMaps,
    twentyStandardApplicationId,
    now,
  }),
  tags: createStandardFieldFlatMetadata({
    objectName,
    workspaceId,
    context: {
      fieldName: 'tags',
      type: FieldMetadataType.MULTI_SELECT,
      label: i18nLabel(
        msg({ message: `Tags`, context: 'fieldMetadata.label' }),
      ),
      description: i18nLabel(
        msg({
          message: `Tags set on the call`,
          context: 'fieldMetadata.description',
        }),
      ),
      icon: 'IconTag',
      isNullable: true,
      options: [
        {
          id: '10e87f3c-f63f-45fd-8775-83849f78400b',
          value: 'FOLLOW_UP',
          label: i18nLabel(
            msg({ message: `Follow-up`, context: 'fieldMetadata.label' }),
          ),
          position: 0,
          color: 'blue',
        },
        {
          id: '0a43afb0-6fe7-47ac-bf8a-850d828142e1',
          value: 'PRICING',
          label: i18nLabel(
            msg({ message: `Pricing`, context: 'fieldMetadata.label' }),
          ),
          position: 1,
          color: 'green',
        },
        {
          id: '37129ce9-0b71-4e37-b01f-9da83c646533',
          value: 'SUPPORT',
          label: i18nLabel(
            msg({ message: `Support`, context: 'fieldMetadata.label' }),
          ),
          position: 2,
          color: 'orange',
        },
      ],
    },
    standardObjectMetadataRelatedEntityIds,
    dependencyFlatEntityMaps,
    twentyStandardApplicationId,
    now,
  }),
  provider: createStandardFieldFlatMetadata({
    objectName,
    workspaceId,
    context: {
      fieldName: 'provider',
      type: FieldMetadataType.SELECT,
      label: i18nLabel(
        msg({ message: `Provider`, context: 'fieldMetadata.label' }),
      ),
      description: i18nLabel(
        msg({
          message: `Telephony service the call came from`,
          context: 'fieldMetadata.description',
        }),
      ),
      icon: 'IconPlug',
      isNullable: true,
      isUIEditable: false,
      options: [
        {
          id: '6064f84f-ba77-4687-84bc-76cf730fb7e3',
          value: 'AIRCALL',
          label: i18nLabel(
            msg({ message: `Aircall`, context: 'fieldMetadata.label' }),
          ),
          position: 0,
          color: 'green',
        },
        {
          id: 'eeb3b9a8-c726-483d-9fdc-37179283897b',
          value: 'ALLO',
          label: i18nLabel(
            msg({ message: `Allo`, context: 'fieldMetadata.label' }),
          ),
          position: 1,
          color: 'purple',
        },
        {
          id: 'f88452cd-4616-4322-8458-f96225a6b49b',
          value: 'RINGOVER',
          label: i18nLabel(
            msg({ message: `Ringover`, context: 'fieldMetadata.label' }),
          ),
          position: 2,
          color: 'blue',
        },
        {
          id: '3ba72f34-9467-43ed-a16d-872e2f599118',
          value: 'JUSTCALL',
          label: i18nLabel(
            msg({ message: `JustCall`, context: 'fieldMetadata.label' }),
          ),
          position: 3,
          color: 'sky',
        },
        {
          id: 'ab03527c-29fd-4589-836c-1a95b191837b',
          value: 'IMPORT',
          label: i18nLabel(
            msg({ message: `Import`, context: 'fieldMetadata.label' }),
          ),
          position: 4,
          color: 'yellow',
        },
        {
          id: 'c9ed83de-f1ab-4cd0-b2b7-63b8576323ae',
          value: 'OTHER',
          label: i18nLabel(
            msg({ message: `Other`, context: 'fieldMetadata.label' }),
          ),
          position: 5,
          color: 'gray',
        },
      ],
    },
    standardObjectMetadataRelatedEntityIds,
    dependencyFlatEntityMaps,
    twentyStandardApplicationId,
    now,
  }),
  callParticipants: createStandardRelationFieldFlatMetadata({
    objectName,
    workspaceId,
    context: {
      type: FieldMetadataType.RELATION,
      morphId: null,
      fieldName: 'callParticipants',
      label: i18nLabel(
        msg({ message: `Participants`, context: 'fieldMetadata.label' }),
      ),
      description: i18nLabel(
        msg({
          message: `Call participants`,
          context: 'fieldMetadata.description',
        }),
      ),
      icon: 'IconUserCircle',
      isNullable: false,
      isUIEditable: false,
      targetObjectName: 'callParticipant',
      targetFieldName: 'call',
      settings: { relationType: RelationType.ONE_TO_MANY },
    },
    standardObjectMetadataRelatedEntityIds,
    dependencyFlatEntityMaps,
    twentyStandardApplicationId,
    now,
  }),
  callTargets: createStandardRelationFieldFlatMetadata({
    objectName,
    workspaceId,
    context: {
      type: FieldMetadataType.RELATION,
      morphId: null,
      fieldName: 'callTargets',
      label: i18nLabel(
        msg({ message: `Relations`, context: 'fieldMetadata.label' }),
      ),
      description: i18nLabel(
        msg({ message: `Call targets`, context: 'fieldMetadata.description' }),
      ),
      icon: 'IconArrowUpRight',
      isNullable: true,
      targetObjectName: 'callTarget',
      targetFieldName: 'call',
      settings: { relationType: RelationType.ONE_TO_MANY },
      junctionTargetFieldUniversalIdentifier:
        STANDARD_OBJECTS.callTarget.fields.targetPerson.universalIdentifier,
    },
    standardObjectMetadataRelatedEntityIds,
    dependencyFlatEntityMaps,
    twentyStandardApplicationId,
    now,
  }),
  callRecordings: createStandardRelationFieldFlatMetadata({
    objectName,
    workspaceId,
    context: {
      type: FieldMetadataType.RELATION,
      morphId: null,
      fieldName: 'callRecordings',
      label: i18nLabel(
        msg({ message: `Call Recordings`, context: 'fieldMetadata.label' }),
      ),
      description: i18nLabel(
        msg({
          message: `Call Recordings`,
          context: 'fieldMetadata.description',
        }),
      ),
      icon: 'IconVideo',
      isNullable: false,
      isUIEditable: false,
      targetObjectName: 'callRecording',
      targetFieldName: 'call',
      settings: { relationType: RelationType.ONE_TO_MANY },
    },
    standardObjectMetadataRelatedEntityIds,
    dependencyFlatEntityMaps,
    twentyStandardApplicationId,
    now,
  }),
  createdBy: createStandardFieldFlatMetadata({
    objectName,
    workspaceId,
    context: {
      fieldName: 'createdBy',
      type: FieldMetadataType.ACTOR,
      label: i18nLabel(
        msg({ message: `Created by`, context: 'fieldMetadata.label' }),
      ),
      description: i18nLabel(
        msg({
          message: `The creator of the record`,
          context: 'fieldMetadata.description',
        }),
      ),
      icon: 'IconCreativeCommonsSa',
      isSystem: true,
      isUIEditable: false,
      isNullable: false,
      defaultValue: {
        source: "'MANUAL'",
        name: "'System'",
        workspaceMemberId: null,
      },
    },
    standardObjectMetadataRelatedEntityIds,
    dependencyFlatEntityMaps,
    twentyStandardApplicationId,
    now,
  }),
  updatedBy: createStandardFieldFlatMetadata({
    objectName,
    workspaceId,
    context: {
      fieldName: 'updatedBy',
      type: FieldMetadataType.ACTOR,
      label: i18nLabel(
        msg({ message: `Updated by`, context: 'fieldMetadata.label' }),
      ),
      description: i18nLabel(
        msg({
          message: `The workspace member who last updated the record`,
          context: 'fieldMetadata.description',
        }),
      ),
      icon: 'IconUserCircle',
      isSystem: true,
      isUIEditable: false,
      isNullable: false,
      defaultValue: {
        source: "'MANUAL'",
        name: "'System'",
        workspaceMemberId: null,
      },
    },
    standardObjectMetadataRelatedEntityIds,
    dependencyFlatEntityMaps,
    twentyStandardApplicationId,
    now,
  }),
  position: createStandardFieldFlatMetadata({
    objectName,
    workspaceId,
    context: {
      fieldName: 'position',
      type: FieldMetadataType.POSITION,
      label: i18nLabel(
        msg({ message: `Position`, context: 'fieldMetadata.label' }),
      ),
      description: i18nLabel(
        msg({
          message: `Call record position`,
          context: 'fieldMetadata.description',
        }),
      ),
      icon: 'IconHierarchy2',
      isSystem: true,
      isNullable: false,
      defaultValue: 0,
    },
    standardObjectMetadataRelatedEntityIds,
    dependencyFlatEntityMaps,
    twentyStandardApplicationId,
    now,
  }),
  searchVector: createStandardFieldFlatMetadata({
    objectName,
    workspaceId,
    context: {
      fieldName: 'searchVector',
      type: FieldMetadataType.TS_VECTOR,
      label: i18nLabel(
        msg({ message: `Search vector`, context: 'fieldMetadata.label' }),
      ),
      description: i18nLabel(
        msg({
          message: `Field used for full-text search`,
          context: 'fieldMetadata.description',
        }),
      ),
      icon: 'IconUser',
      isSystem: true,
      isNullable: true,
    },
    standardObjectMetadataRelatedEntityIds,
    dependencyFlatEntityMaps,
    twentyStandardApplicationId,
    now,
  }),
});
