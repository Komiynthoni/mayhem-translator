@echo off
python -m PyInstaller --noconfirm --onefile --windowed --name "MayhemTranslator" ^
  --add-data "index.html;." ^
  --add-data "guide.html;." ^
  --add-data "styles.css;." ^
  --add-data "script.js;." ^
  --collect-all webview ^
  --collect-all clr_loader ^
  --collect-all pythonnet ^
  app.py
