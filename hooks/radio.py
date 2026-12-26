"""Shows phraseology as easy-to-scan radio exchanges.

Write phraseology in any page like this:

    > Pilot: SVA1043, stand 403, request pushback.
    > Ground: SVA1043, push and start approved, face south on Echo.

Two older styles are converted too, so those pages don't need rewriting:
the "> **SMC:** _..._" quotes in the SOPs, and the "Controller Transmissions |
Pilot Transmissions" tables in the Radiotelephony Manual.
"""
import html
import re

PILOT = {"pilot"}
STATIONS = {
    "controller", "delivery", "ground", "apron", "tower", "approach", "control",
    "gmp", "smc", "gmc", "apn", "air", "app", "app 1", "apf", "fmc",
}

QUOTE = re.compile(
    r"^(?P<indent>[ \t]*)>\s*"
    r"(?:\*\((?P<note>[^)]*)\)\*\s*)?"
    r"\*{0,2}(?P<who>[A-Za-z][A-Za-z0-9 ]{1,15}):\*{0,2}\s*"
    r"(?P<text>\S.*)$"
)
FENCE = re.compile(r"^\s*(```|~~~)")


def _call(who, text, note=None):
    side = "pilot" if who.lower() in PILOT else "atc"
    text = re.sub(r"\*\*|~~|__", "", text).strip().strip("*_ ").strip("\"“”").strip()
    note = f'<span class="radio-note">{html.escape(note)}</span>' if note else ""
    return (
        f'<div class="radio-call radio-call--{side}">'
        f'<span class="radio-who">{html.escape(who)}</span>'
        f'<span class="radio-text">{note}{html.escape(text, quote=False)}</span></div>'
    )


def _quote(line):
    match = QUOTE.match(line)
    if match and match["who"].strip().lower() in PILOT | STATIONS:
        return match
    return None


def _cells(line):
    return [cell.strip() for cell in line.strip().strip("|").split("|")]


def _table_header(line):
    """Return the two speakers if this line starts a transmissions table."""
    if "Transmissions" not in line or "|" not in line:
        return None
    names = [re.sub(r"\*|Transmissions", "", cell).strip() for cell in _cells(line)]
    return names if sorted(names) == ["Controller", "Pilot"] else None


def on_page_markdown(markdown, **kwargs):
    lines = markdown.split("\n")
    out, i, fenced = [], 0, False

    def emit(indent, calls):
        out.extend(["", f'{indent}<div class="radio">{"".join(calls)}</div>', ""])

    while i < len(lines):
        line = lines[i]
        if FENCE.match(line):
            fenced = not fenced

        speakers = None if fenced else _table_header(line)
        if speakers:
            indent = line[: len(line) - len(line.lstrip())]
            calls = []
            i += 2  # skip the header and the |---|---| line
            while i < len(lines) and lines[i].strip().startswith("|"):
                for who, text in zip(speakers, _cells(lines[i])):
                    if text:
                        calls.append(_call(who, text))
                i += 1
            emit(indent, calls)
            continue

        match = None if fenced else _quote(line)
        if match:
            indent, calls = match["indent"], []
            while match and match["indent"] == indent:
                calls.append(_call(match["who"].strip(), match["text"], match["note"]))
                i += 1
                # Blank lines between calls still belong to the same exchange.
                j = i
                while j < len(lines) and not lines[j].strip(" \t>"):
                    j += 1
                match = _quote(lines[j]) if j < len(lines) else None
                if match and match["indent"] == indent:
                    i = j
            emit(indent, calls)
            continue

        out.append(line)
        i += 1
    return "\n".join(out)
