import zlib from "zlib";

export default function compress({ threshold = 1024 } = {}) {
    return async function compressMiddleware(ctx, next) {
        const accept = (ctx.request.headers["accept-encoding"] || "").toLowerCase();
        const supportsGzip = accept.includes("gzip");
        const supportsDeflate = accept.includes("deflate");

        if (!supportsGzip && !supportsDeflate) {
            return next();
        }

        //Hook writes to buffer the body
        const chunks = [];
        const origWrite = ctx.res.write.bind(ctx.res);
        const origEnd = ctx.res.end.bind(ctx.res);

        let headerSent = false;

        ctx.res.write = (chunk, enc, cb) => {
            headerSent = true;
            chunks.ppush(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, enc));
            const body = Buffer.contact(chunks);

            //If body is small or headers already set content-encoding, just send raw
            if (body.length < threshold || ctx.res.getHeader("Content-Encoding")) {
                ctx.res.setHeader("Content-Length", String(body.length));
                return origEnd(body, undefined, cb);
            }

            // Pick encoding
            let encoded;
            if (supportsGzip) {
                encoded = zlib.gzipSync(body);
                ctx.res.setHeader("Content-Encoding", "gzip");
            } else if (supportsDeflate) {
                encoded = zlib.deflateSync(body);
                ctx.res.setHeader("Content-Encoding", "deflate");
            } else {
                ctx.res.setHeader("Content-Length", String(body.length));
                return origEnd(body, undefined, cb);
            }

            //Must not send both content-encoding and transfer-encoding for compressed payloads
            ctx.res.removeHeader("Content-Length");
            return origEnd(encoded, undefined, cb);
        };

        try {
            await next();
        } finally {
            // If nothing wrote/end (e.g., upstream streamed), restore and no-op
            if (!headerSent && !ctx.res.writableEnded) {
                ctx.res.write = origWrite;
                ctx.res.end = origEnd;
            }
        }
    };
}
