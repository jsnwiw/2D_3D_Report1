"""Utility helpers shared by the scripts.

Only very small helpers are needed for this project – currently a
`read_file` function that reads a text file using UTF‑8 encoding.
"""

def read_file(path: str, encoding: str = "utf-8") -> str:
    """Return the full contents of *path*.

    The helper centralises the `open(..., encoding='utf-8')` pattern so the
    individual scripts stay concise.
    """
    with open(path, "r", encoding=encoding) as f:
        return f.read()
