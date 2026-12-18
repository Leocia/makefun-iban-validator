# Fastest Bulk IBAN Checksum Validator

[![make.fun bounty](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![rank](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/Leocia/makefun-iban-validator/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![reward](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/Leocia/makefun-iban-validator/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)

Entry for the make.fun bounty [Fastest Bulk IBAN Checksum Validator in Node](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9).

`main.ts` validates a bulk list of IBANs, one per input line, and writes one
`CC VALID` or `CC INVALID` answer line per input line (`XX` when the first two
non-space characters are not both ASCII letters). It is a single-pass byte
scanner with no per-line string allocation: spaces are skipped, letters are
upper-cased in place, the mod-97 checksum is accumulated incrementally over
the rearranged IBAN (body first, then the four leading characters), and the
output is written into one preallocated buffer as raw bytes. Non-ASCII input
is handled at the UTF-8 byte level, so accented, Greek, or Cyrillic letters
count as single invalid characters. Local grade on the kit's dev examples:
100 points, 3 of 3 cases passed.

Run it the way the grader does:

```sh
MAKEFUN_INPUT_DIR=/input MAKEFUN_OUTPUT_DIR=/output node main.ts
```

It reads the `.in` file in the input directory and writes the matching `.out`
file to the output directory, using only Node's standard library.
