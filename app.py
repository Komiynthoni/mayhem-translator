import os
import sys
import webview


def resource_path(filename: str) -> str:
    base_dir = getattr(sys, "_MEIPASS", os.path.dirname(os.path.abspath(__file__)))
    return os.path.join(base_dir, filename)


class DesktopAPI:
    def __init__(self) -> None:
        self._window = None
        self._on_top = False

    def attach(self, window: webview.Window) -> None:
        self._window = window

    def get_on_top(self) -> bool:
        return self._on_top

    def toggle_on_top(self) -> bool:
        self._on_top = not self._on_top
        if self._window is not None:
            self._window.on_top = self._on_top
        return self._on_top


def main() -> None:
    api = DesktopAPI()
    entry = resource_path("index.html")
    window = webview.create_window(
        title="Mayhem Translator",
        url=entry,
        js_api=api,
        width=640,
        height=600,
        min_size=(460, 480),
        background_color="#111113",
    )
    api.attach(window)
    webview.start(http_server=True)


if __name__ == "__main__":
    main()
