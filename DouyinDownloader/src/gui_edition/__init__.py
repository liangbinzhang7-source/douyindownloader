def main() -> int:
    # Delay heavy GUI imports until the entry point is invoked to avoid
    # preloading the Qt layer during package import (fixes runpy warnings).
    from .main_qt import main as _main

    return _main()


__all__ = ["main"]
