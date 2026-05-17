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
export const txtReader = {
    manifest: {
        id: 'txt-reader',
        version: '1.0.0',
        description: 'Read .txt / .md / .csv / .log and other plain-text artefacts.',
        author: 'SwarmAI Meeting Hub built-in',
        handles: ['artefact-shared'],
        mimeTypes: ['text/*', 'application/json'],
        fileExtensions: ['.txt', '.md', '.csv', '.log', '.json'],
        trusted: true,
        configSchema: {
            type: 'object',
            properties: {
                maxFullReadBytes: { type: 'number', default: 5 * 1024 * 1024 },
                truncateHeadBytes: { type: 'number', default: 256 * 1024 },
                truncateTailBytes: { type: 'number', default: 64 * 1024 },
            },
        },
    },
    init() {
        /* no-op */
    },
    async onArtefactShared(input) {
        const { fetchBytes, label, sizeBytes, config } = input;
        const maxFull = config.maxFullReadBytes ?? 5 * 1024 * 1024;
        const headCap = config.truncateHeadBytes ?? 256 * 1024;
        const tailCap = config.truncateTailBytes ?? 64 * 1024;
        const bytes = await fetchBytes();
        let text;
        let truncated = false;
        if (sizeBytes <= maxFull) {
            text = decodeUtf8(bytes);
        }
        else {
            truncated = true;
            const head = decodeUtf8(bytes.subarray(0, headCap));
            const tail = decodeUtf8(bytes.subarray(bytes.length - tailCap));
            text = `${head}\n\n...[truncated ${sizeBytes - headCap - tailCap} bytes from middle]...\n\n${tail}`;
        }
        const summary = truncated
            ? `Text "${label ?? 'untitled'}" indexed (head+tail only — file too large).`
            : `Text "${label ?? 'untitled'}" indexed: ${text.length} characters.`;
        return {
            extractedText: text,
            summary,
            ...(truncated ? { warnings: [`File >${maxFull} bytes; head+tail extracted`] } : {}),
        };
    },
};
function decodeUtf8(buf) {
    if (buf.length >= 3 && buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf) {
        return buf.subarray(3).toString('utf8');
    }
    return buf.toString('utf8');
}
//# sourceMappingURL=index.js.map