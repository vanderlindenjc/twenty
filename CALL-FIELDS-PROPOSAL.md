# Call fields for dialers: proposal

Context: Stride (CentralApp) is moving from Freshsales to Twenty Cloud, with Twenty as the single record of truth and an AI-first workflow where a human only makes the phone call. This branch adds the fields we need on the standard `call` and `callRecording` objects from #32659, so dialer apps (Aircall, Ringover, JustCall, Allo) and our Freshsales import can write the same shape.

It keeps the split from #32659: `call` holds what happened on the line, `callRecording` holds the media and what was derived from it, and an agent reads a call and its recordings in one query.

## Fields added

On `call`:

| Field | Type | UI | What it holds |
| --- | --- | --- | --- |
| `notes` | RICH_TEXT | editable | The caller's own notes. Main human input for the AI follow-up. |
| `talkDurationSeconds` | NUMBER | read-only | Talk time as the source reports it. Kept next to the timestamps because imports and some webhooks send a duration with no `answeredAt`. |
| `endReason` | SELECT | read-only | Why the call ended: `CALLER_HUNG_UP`, `AGENT_HUNG_UP`, `NO_AGENT_AVAILABLE`, `OUT_OF_HOURS`, `ABANDONED_IN_IVR`, `TRANSFERRED`, `OTHER`. Complements `status` (what happened) for missed-call routing. |
| `tags` | MULTI_SELECT | editable | Tags from the dialer or set by reps. Seeded with `FOLLOW_UP`, `PRICING`, `SUPPORT`; workspaces add their own. |
| `provider` | SELECT | read-only | Telephony service: `AIRCALL`, `ALLO`, `RINGOVER`, `JUSTCALL`, `IMPORT`, `OTHER`. Needed because imported history has no `applicationId`. Workspaces can add options. |

On `callRecording`:

| Field | Type | UI | What it holds |
| --- | --- | --- | --- |
| `sentiment` | SELECT | read-only | `POSITIVE`, `NEUTRAL`, `NEGATIVE`, from the provider's AI or our own pass on the transcript. |
| `language` | TEXT | read-only | Spoken language as a BCP 47 code (`fr-BE`, `nl-BE`). Belgium is multilingual, and the summary prompt depends on it. |

All new fields are nullable, so existing writers keep working.

## Who sends what

Checked against each provider's public API reference on 2026-12-15 (sources below). "AI add-on" means the field comes from the provider's paid conversation-intelligence product. The Freshsales column comes from our export, not from public docs.

| Field | Aircall | Ringover | JustCall | Allo | Freshsales history |
| --- | --- | --- | --- | --- | --- |
| `notes` | yes, `comments` (max 5 per call) | yes, `note` | yes, `call_info.notes` | no on the call; separate `conversation_note.*` events per conversation | yes |
| `talkDurationSeconds` | no field; docs say compute `ended_at - answered_at` | yes, `incall_duration` | yes, `call_duration.conversation_time` | total only, `length_in_minutes` (no answered or end time) | duration only |
| `endReason` | missed calls only, `missed_call_reason` | partly, `last_state` + `hangup_by` | missed calls only, `call_info.missed_call_reason` | no; `result` plus `transfer_to` | no |
| `tags` | yes, `tags` | yes, `tags` | yes, `tags` (Sales Dialer and AI data) | yes, `tags` | no |
| `provider` | set by the app | set by the app | set by the app | set by the app | `IMPORT` |
| `sentiment` | AI add-on, per participant | AI add-on, per segment (`moods`, a label and score) | AI add-on, `customer_sentiment` | not sent | no |
| `language` | AI add-on, `transcription.content.language` (e.g. `fr-FR`) | AI add-on, Empower `language` | not sent | not sent | no |
| `transcript` / `summary` (existing) | AI add-on | AI add-on (Empower) | AI add-on | yes, `transcriptions`, `summary` | no |

What this means for the mapping:

- Allo's `call.completed` is richer than we first thought: about 27 fields, including tags, an AI summary and a transcript. Its outcome goes in `status`, and a transfer can be read from `transfer_to`, but it gives no hang-up reason.
- Aircall and JustCall give an end reason only for missed calls. Aircall's values are `out_of_opening_hours`, `short_abandoned`, `abandoned_in_ivr`, `abandoned`, `no_available_agent` and `agents_did_not_answer`. "Agents did not answer" and "short abandoned" have no exact match in `endReason`, so they map to `NO_AGENT_AVAILABLE` and `CALLER_HUNG_UP`, or the list could gain two values.
- Sentiment comes per participant (Aircall) or per segment (Ringover). `callRecording.sentiment` holds the customer's overall sentiment, which the app picks or computes.
- Each provider has its own transcript shape: Aircall `utterances` with times in seconds, JustCall sentences, Allo segments with an ISO time and a `USER`/`EXTERNAL` speaker. Apps map them to the shape below, as the Fathom and Fireflies apps already do.

Sources: [Aircall API reference](https://developers.aircall.io/api-references), [Ringover public OpenAPI spec](https://developer.ringover.com/web/openapi_public.yml), [JustCall call object](https://developer.justcall.io/docs/justcall-call-object), [JustCall AI data](https://help.justcall.io/en/articles/8820238-accessing-justcall-ai-data-using-apis), [Allo webhook event catalog](https://www.withallo.com/docs/webhooks/event-catalog).

The Freshsales history is 371k calls and 222k recordings (127 GB).

## A phone call recording with no meeting bot

`callRecording.status` and `recordingRequestStatus` are required, with defaults `SCHEDULED` and `REQUESTED`. That does not block a phone call: Fathom, Fireflies and Granola already write bot-less recordings by setting `status` explicitly, and the call recorder only acts on a recording that is `SCHEDULED` + `REQUESTED` with no `externalBotId`.

What a dialer app or importer should write:

- `status: COMPLETED` when there is audio, a transcript or a summary.
- `status: NOT_RECORDED` when the call was logged but not recorded.
- Leave `recordingRequestStatus` at its default.

The trap is the default. A dialer that omits `status` creates a recording that looks like a pending bot. This branch does not change it, because the recorder relies on it. If you prefer, a default that fits both (or an explicit `kind`) is a small follow-up.

## Transcript and summary are open to any writer

`transcript` and `summary` have `isUIEditable: false`, which only hides editing in the UI. The API accepts writes from any app or API key with write access to `callRecording`. The only `callRecording` hook stamps `applicationId` on create when the writer is an app. Nothing in this branch changes that.

## Transcript shape

This is not a new format. It is what `parseCallRecordingTranscriptEntries` in `twenty-shared` already reads, and what the recorder, Fathom and Fireflies apps already write (it follows Recall.ai's diarized output):

```json
[
  {
    "participant": { "name": "Jane Rep" },
    "words": [
      {
        "text": "Bonjour",
        "start_timestamp": { "relative": 0.4 },
        "end_timestamp": { "relative": 0.9 }
      }
    ]
  }
]
```

- One entry per speaker turn. `words` is required and must not be empty. Timestamps are optional, in seconds from the start of the audio.
- A dialer that only has sentence-level text can send one word per sentence, as the Fireflies app does.
- While a transcript is not ready, writers store a status marker instead: `{ "status": "PENDING" | "FAILED" | "EMPTY", "subCode"?: string }`.

## Upgrade path

`upgrade:2-73:add-dialer-call-fields` is a workspace command in the 2.73 folder, following `upgrade:2-73:add-chat-unread-message-count`. It creates the seven fields and their select options on workspaces that already have `call` and `callRecording`. If a workspace already has a custom field with the same name on that object, it skips that field and logs a warning instead of failing. It does not run collision renames like `upgrade:2-72:sync-call-standard-objects`.

A workspace upgrading from before 2.72 gets the new `call` fields earlier, from `upgrade:2-72:sync-call-standard-objects`, because that command collects every field of the current call definitions. The 2.73 command then finds them and skips them. Its spec pinned the option count, which goes from 16 to 32.

## Left to Twenty

- Whether a skipped name collision should be renamed, as #32659 does for objects.
- Adding the new fields to the call list view and the call record-page fields view (not done here, to keep the upgrade to fields only).
- The `SCHEDULED` default on `callRecording.status` for non-bot writers (see above).
- The tag seed options, if you would rather start with none.
- Whether `endReason` should gain `AGENTS_DID_NOT_ANSWER` and `SHORT_ABANDONED` to match Aircall's missed-call reasons.
- Translations: new labels go through the usual i18n pipeline; catalogs are not committed here.

Not in this branch, sent separately as design proposals: external recording storage (for the 127 GB of history), the phone-click handler, and the persistent call panel.
