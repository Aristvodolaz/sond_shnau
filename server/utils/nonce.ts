// Consumes whole tags, so "<script" inside a quoted attribute (user text in <meta>) is never touched
const TAG = /<script\b((?:[^>"']|"[^"]*"|'[^']*')*)>([\s\S]*?<\/script>)|<(?:[^>"']|"[^"]*"|'[^']*')*>/gi

export function addScriptNonce(html: string, nonce: string): string {
  return html.replace(TAG, (tag, attrs?: string, rest?: string) =>
    attrs === undefined ? tag : `<script nonce="${nonce}"${attrs}>${rest}`
  )
}
