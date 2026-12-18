# IBAN validator — build notes

A million lines means tiny per-line work:
strip spaces, upper case, one anchored shape
check, then the mod-97 walk digit by digit
so no big integers are ever built. The
rearrangement is done by index rather than
by slicing new strings, letters feed two
digits through the same remainder step, and
output is joined once at the end.
Revision: brief examples verified exactly.
