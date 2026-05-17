/**
 * Built-in plugin — txt-reader.
 *
 * Reads plain-text artefacts (.txt, .md, .csv, .log, plus any text/* mime).
 * UTF-8 BOM aware. Caps at 5MB by default (configurable) — texts above
 * the cap fall back to a head+tail extraction so search still works on
 * very large logs.
 *
 * Zero external dependencies.
 */
import type { MeetingHubPlugin } from '@swarmai/meeting-hub-sdk';
export declare const txtReader: MeetingHubPlugin;
//# sourceMappingURL=index.d.ts.map