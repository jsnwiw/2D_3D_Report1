"""Check mobile CSS sections.

This module uses the shared :func:`read_file` helper from
``scripts.common.utils`` to load ``css/mobile.css`` and prints a slice of
lines for manual inspection.
"""

from scripts.common.utils import read_file

def main():
    text = read_file('css/mobile.css')
    lines = text.splitlines()
    # Print lines 80‑180 (1‑based indexing in original script)
    print('\n'.join(lines[80:180]))

if __name__ == "__main__":
    main()
