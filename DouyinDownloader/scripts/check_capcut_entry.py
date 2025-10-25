#!/usr/bin/env python3
"""
Utility script to verify whether CapCut (剪映) can be launched into its editing UI on macOS.

The script performs the following steps:
1. Checks that CapCut is installed and discoverable by LaunchServices.
2. Tries to launch/activate CapCut.
3. Uses AppleScript via System Events to confirm a window appears within a configurable timeout.

Output codes:
- SUCCESS: CapCut launched and a window became available.
- NOT_FOUND: CapCut is not installed or could not be resolved by LaunchServices.
- ACCESSIBILITY_DISABLED: System Events lacks permission to inspect UI elements.
- NO_WINDOW: CapCut launched but no window appeared before timeout.
- NOT_RUNNING: CapCut never reported a running process.
- APPLESCRIPT_ERROR: Unhandled AppleScript failure (details printed to stderr).
- PLATFORM_UNSUPPORTED: Current OS is not macOS.
"""

from __future__ import annotations

import argparse
import platform
import subprocess
import sys
from textwrap import dedent


CAPCUT_APP_NAME = "CapCut"
DEFAULT_TIMEOUT = 20


def ensure_mac_platform() -> None:
    if platform.system() != "Darwin":
        print("PLATFORM_UNSUPPORTED: This check currently supports only macOS.", file=sys.stderr)
        sys.exit(2)


def has_capcut_installed() -> bool:
    """Return True if CapCut is discoverable by LaunchServices via AppleScript."""
    try:
        result = subprocess.run(
            ["osascript", "-e", f'id of application "{CAPCUT_APP_NAME}"'],
            check=True,
            capture_output=True,
            text=True,
        )
    except subprocess.CalledProcessError:
        return False

    return bool(result.stdout.strip())


def run_capcut_check(timeout: int) -> int:
    """Attempt to open CapCut and verify a window appears within timeout seconds."""
    apple_script = dedent(
        """
        on run argv
            if (count of argv) < 2 then
                error "Expected timeout and app name."
            end if

            set timeoutSeconds to (item 1 of argv) as integer
            set appName to item 2 of argv

            tell application appName
                launch
                activate
            end tell

            try
                tell application "System Events"
                    if UI elements enabled is false then
                        return "ACCESSIBILITY_DISABLED"
                    end if

                    set endTime to (current date) + timeoutSeconds
                    set processName to appName

                    repeat while (current date) is less than endTime
                        set processIsRunning to exists process processName

                        if processIsRunning then
                            if (count of windows of process processName) > 0 then
                                return "SUCCESS"
                            end if
                        end if

                        delay 0.5
                    end repeat

                    if exists process processName then
                        return "NO_WINDOW"
                    else
                        return "NOT_RUNNING"
                    end if
                end tell
            on error errMsg number errNum
                return "APPLESCRIPT_ERROR:" & errNum & ":" & errMsg
            end try
        end run
        """
    ).strip()

    try:
        result = subprocess.run(
            ["osascript", "-"] + [str(timeout), CAPCUT_APP_NAME],
            input=apple_script,
            text=True,
            capture_output=True,
            check=True,
        )
    except subprocess.CalledProcessError as err:
        sys.stderr.write(err.stderr or "")
        print("APPLESCRIPT_ERROR: AppleScript execution failed.", file=sys.stderr)
        return 5

    outcome = result.stdout.strip()
    if not outcome:
        print("APPLESCRIPT_ERROR: AppleScript returned no output.", file=sys.stderr)
        return 5

    if outcome.startswith("APPLESCRIPT_ERROR:"):
        # Forward the AppleScript-reported error to stderr for troubleshooting.
        sys.stderr.write(f"{outcome}\n")
        return 5

    if outcome == "SUCCESS":
        print("SUCCESS: CapCut opened and a window is visible.")
        return 0

    if outcome == "NO_WINDOW":
        print(
            "NO_WINDOW: CapCut launched, but no window appeared before the timeout.",
            file=sys.stderr,
        )
        return 3

    if outcome == "NOT_RUNNING":
        print(
            "NOT_RUNNING: CapCut did not report as a running process within the timeout.",
            file=sys.stderr,
        )
        return 4

    if outcome == "ACCESSIBILITY_DISABLED":
        print(
            "ACCESSIBILITY_DISABLED: Enable 'System Events' accessibility access for automation.",
            file=sys.stderr,
        )
        return 6

    # Any other outcome is unexpected; report verbatim for diagnosis.
    print(outcome, file=sys.stderr)
    return 5


def parse_args(argv: list[str]) -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Check whether CapCut (剪映) can be opened into an editing window."
    )
    parser.add_argument(
        "--timeout",
        type=int,
        default=DEFAULT_TIMEOUT,
        help=f"Seconds to wait for CapCut to show a window (default: {DEFAULT_TIMEOUT}).",
    )
    return parser.parse_args(argv)


def main(argv: list[str]) -> int:
    ensure_mac_platform()
    if not has_capcut_installed():
        print("NOT_FOUND: CapCut is not installed or not discoverable via LaunchServices.", file=sys.stderr)
        return 1

    args = parse_args(argv)
    return run_capcut_check(timeout=args.timeout)


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
