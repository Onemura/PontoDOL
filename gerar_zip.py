import os
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent
ZIP_NAME = 'pontodol.zip'
EXCLUDE_DIRS = {'node_modules', '.next', 'out', 'build', '__pycache__'}
EXCLUDE_FILES = {ZIP_NAME, Path(__file__).name}


def should_include(path: Path) -> bool:
    if path.name in EXCLUDE_FILES:
        return False

    for part in path.parts:
        if part in EXCLUDE_DIRS:
            return False
    return True


def create_zip():
    zip_path = ROOT / ZIP_NAME
    if zip_path.exists():
        zip_path.unlink()

    with zipfile.ZipFile(zip_path, 'w', zipfile.ZIP_DEFLATED) as archive:
        for path in sorted(ROOT.rglob('*')):
            if path.is_file() and should_include(path):
                archive.write(path, path.relative_to(ROOT))

    print(f'Arquivo {ZIP_NAME} criado com sucesso em: {zip_path}')


if __name__ == '__main__':
    create_zip()
