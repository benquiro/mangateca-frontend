# Mangateca frontend — working rules

## Reading files (token budget)

The design files are large: `docs/design/guia-de-diseno.md` (~64 KB), `10-mi-cuenta.html` (~87 KB) and each other prototype (35–57 KB). A full read of one costs 10–25k tokens.

- Never read a prototype or the design guide whole. Locate first, then read only the range:
  1. `grep -n "<symbol or text>" <file>` to get line numbers.
  2. `Read` with `offset`/`limit` (or `sed -n 'A,Bp'`) for just that block, usually under 120 lines.
- For the guide, list headings with `grep -n '^#' docs/design/guia-de-diseno.md` and read only the section being changed.
- Do not re-read a file after `Edit`/`Write` to confirm it; the tool already fails if the edit did not apply.
- Do not read a file again if its relevant part is already in the conversation.
- For changes repeated across prototypes (header, footer, menus), use `grep -n` per file plus targeted `Edit`, or a scripted replacement, instead of reading each file.
- Verify renders with headless Chrome screenshots or a filtered `--dump-dom | grep`, never by dumping the full DOM into the conversation.
- Keep shell output short: `| head`, `| tail`, `wc -l`, counts.
