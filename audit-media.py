"""Validate local asset files, not scientific accuracy or publication permission."""
from pathlib import Path
from PIL import Image
import argparse, hashlib, json, re


def audit(root):
    root = Path(root).resolve()
    text = (root / 'media.mjs').read_text(encoding='utf-8').strip()
    prefix = 'export const mediaByArticle = '
    if not text.startswith(prefix):
        raise ValueError('unsupported media registry')
    registry = json.loads(text[len(prefix):].removesuffix(';'))
    rows, errors, seen = [], [], set()
    for article, m in sorted(registry.items()):
        try:
            asset = m['assetId']
            if not re.fullmatch(r's55-(?:0[1-9]|[1-9][0-9]|100)', article) or m['articleId'] != article or asset != article + '-main':
                raise ValueError('ID mismatch')
            if not m.get('generationId') or not m.get('alt') or not m.get('caption'):
                raise ValueError('missing generation ID or description')
            row = {'articleId': article, 'assetId': asset, 'reviewStatus': m['reviewStatus'], 'rightsStatus': m['rightsStatus']}
            sizes = []
            for kind, directory, suffix, fmt, pathkey, pixelkey in (
                ('original', 'original', '.png', 'PNG', 'originalPath', 'originalPixels'),
                ('web', 'web', '.webp', 'WEBP', 'path', 'webPixels')):
                expected = f'assets/{directory}/{asset}{suffix}'
                if m[pathkey] != expected:
                    raise ValueError(f'{kind}: path mismatch')
                p = root / expected
                if not p.is_file() or p.is_symlink() or not p.resolve().is_relative_to(root):
                    raise ValueError(f'{kind}: missing or unsafe file')
                with Image.open(p) as im:
                    im.load()
                    if im.format != fmt or list(im.size) != m[pixelkey]:
                        raise ValueError(f'{kind}: format or dimensions mismatch')
                    sizes.append(im.size)
                digest = hashlib.sha256(p.read_bytes()).hexdigest()
                if digest in seen:
                    raise ValueError(f'{kind}: duplicate image file')
                seen.add(digest)
                row[kind] = {'path': expected, 'pixels': m[pixelkey], 'bytes': p.stat().st_size, 'sha256': digest}
            (ow, oh), (ww, wh) = sizes
            if ww > ow or wh > oh or max(ww, wh) > 1280 or abs(ww/wh - ow/oh) > 0.005:
                raise ValueError('web derivative is upscaled, oversized or distorted')
            row['originalPpiAt140mm'] = round(ow / (140/25.4), 1)
            rows.append(row)
        except (KeyError, TypeError, ValueError, OSError) as exc:
            errors.append(f'{article}: {exc}')
    return {'checked': len(registry), 'passed': len(rows), 'errors': errors, 'assets': rows, 'note': 'File checks only; scientific review and rights remain separate.'}


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--root', default=str(Path(__file__).parent))
    parser.add_argument('--output')
    args = parser.parse_args()
    result = audit(args.root)
    output = json.dumps(result, ensure_ascii=False, indent=2)
    if args.output:
        Path(args.output).write_text(output + '\n', encoding='utf-8')
    print(output)
    raise SystemExit(1 if result['errors'] or not result['checked'] else 0)
