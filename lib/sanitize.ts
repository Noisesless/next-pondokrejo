/**
 * Sanitize upstream HTML fragments before rendering with dangerouslySetInnerHTML.
 * Strips executable elements, inline event handlers, and dangerous URI schemes.
 */
export function sanitizeHtml(html: string): string {
    if (!html) return "";

    return html
        .replace(/<\s*(script|iframe|object|embed|form|meta|base|link)[^>]*>[\s\S]*?<\/\s*\1\s*>/gi, "")
        .replace(/<\s*(script|iframe|object|embed|form|meta|base|link)[^>]*\/?>/gi, "")
        .replace(/\son[a-z]+\s*=\s*(['"])[\s\S]*?\1/gi, "")
        .replace(/\son[a-z]+\s*=\s*[^\s>]+/gi, "")
        .replace(/(href|src|action|formaction|xlink:href)\s*=\s*(['"])\s*(javascript|vbscript|data\s*:\s*text\/html):[\s\S]*?\2/gi, '$1="#"')
        .replace(/(javascript|vbscript):/gi, "");
}
