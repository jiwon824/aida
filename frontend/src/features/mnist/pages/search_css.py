import os
import re

root_dir = r"C:\Users\SSAFY\Desktop\자율\S14P31D105\frontend\src"
pattern = re.compile(r"postoffice-sprite|postoffice_bot_pixel|is-fail|is-idle")

for dirpath, _, filenames in os.walk(root_dir):
    for filename in filenames:
        if filename.endswith(".css"):
            filepath = os.path.join(dirpath, filename)
            try:
                with open(filepath, "r", encoding="utf-8") as f:
                    for i, line in enumerate(f, 1):
                        if pattern.search(line):
                            print(f"{filepath}:{i}: {line.strip()}")
            except Exception as e:
                pass
