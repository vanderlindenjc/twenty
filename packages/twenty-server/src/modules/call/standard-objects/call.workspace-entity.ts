import { type RichTextMetadata } from 'twenty-shared/types';

import { BaseWorkspaceEntity } from 'src/engine/twenty-orm/base.workspace-entity';
import { type EntityRelation } from 'src/engine/workspace-manager/workspace-migration/types/entity-relation.interface';
import { type CallParticipantWorkspaceEntity } from 'src/modules/call/standard-objects/call-participant.workspace-entity';
import { type CallTargetWorkspaceEntity } from 'src/modules/call/standard-objects/call-target.workspace-entity';

export type CallDirection = 'INBOUND' | 'OUTBOUND';

export type CallStatus =
  | 'RINGING'
  | 'IN_PROGRESS'
  | 'ANSWERED'
  | 'NO_ANSWER'
  | 'BUSY'
  | 'VOICEMAIL'
  | 'FAILED';

export type CallEndReason =
  | 'CALLER_HUNG_UP'
  | 'AGENT_HUNG_UP'
  | 'NO_AGENT_AVAILABLE'
  | 'AGENTS_DID_NOT_ANSWER'
  | 'OUT_OF_HOURS'
  | 'ABANDONED_IN_IVR'
  | 'SHORT_ABANDONED'
  | 'TRANSFERRED'
  | 'OTHER';

export class CallWorkspaceEntity extends BaseWorkspaceEntity {
  title: string | null;
  direction: CallDirection;
  status: CallStatus;
  // Workspaces can add their own outcome options
  outcome: string | null;
  startedAt: string | null;
  answeredAt: string | null;
  endedAt: string | null;
  externalId: string | null;
  applicationId: string | null;
  notes: RichTextMetadata | null;
  talkDurationSeconds: number | null;
  endReason: CallEndReason | null;
  // Workspaces can add their own tag and provider options
  tags: string[] | null;
  provider: string | null;
  callParticipants: EntityRelation<CallParticipantWorkspaceEntity[]>;
  callTargets: EntityRelation<CallTargetWorkspaceEntity[]>;
}
