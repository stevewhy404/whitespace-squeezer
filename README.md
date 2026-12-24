[![make.fun · u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36](https://make.fun/badge/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36/stevewhy404/whitespace-squeezer/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36/stevewhy404/whitespace-squeezer/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36)

# Whitespace Squeezer: Fastest Node 22 Normalizer

`main.ts` (Node.js 22, standard library only) reads the single file in `/input/<id>.in` and writes the normalized text to `/output/<id>.out`: every run of spaces/tabs between other characters of a line becomes one space, runs at either end of a line are removed, blank-only lines become empty, and the LF structure is preserved exactly (no trailing newline added or removed). Input/output directories can be overridden with `MAKEFUN_INPUT_DIR` / `MAKEFUN_OUTPUT_DIR`.

The transform works on raw bytes and never decodes UTF-8: a blank is exactly space (32) or tab (9) and a line ends exactly at LF (10), so VT, FF, NBSP, the other Unicode spaces, U+2028/U+2029 and a BOM are ordinary content and pass through unchanged. It is a single in-place pass over the input buffer — the output is never longer than the input and the write index never passes the read index, so no second buffer is allocated. Content stretches use a fast path (any byte above 32 is content), giving the inner copy loop one comparison per byte; a blank run after content owes one space, paid only if more content follows on the same line.

Verified byte-for-byte on all six public examples (including the 200,000-blank runs and the 2.8 MB practice file), on an empty file, and on 60 randomized fuzz inputs mixing tabs, blank lines, VT/FF, NBSP, U+2028, BOMs and multi-byte characters against an independent reference.

## Run it

```sh
mkdir -p /tmp/in /tmp/out
printf '  hello \t world  \n\n\tfoo\tbar\n' > /tmp/in/p1-practice.in
MAKEFUN_INPUT_DIR=/tmp/in MAKEFUN_OUTPUT_DIR=/tmp/out node main.ts
cat /tmp/out/p1-practice.out
```
