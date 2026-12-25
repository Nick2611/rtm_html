"""Logos de clientes a una sola tinta: negro con transparencia real, recortados al dibujo. La cinta los invierte en
oscuro. Lo claro del original queda más transparente y el blanco desaparece; `piso` es la tinta mínima de un color
claro que tiene que seguir viéndose (el amarillo de BA o de los aros).
    python3 scripts/imagenes/logos.py     (Pillow y numpy) logos_clientes/ -> src/assets/clientes/"""
from pathlib import Path
import numpy as np
from PIL import Image

SITE = Path(__file__).resolve().parents[2]
LOGOS = {  # archivo nuevo: (original, piso, ganancia)
    'shell': ('Logo-Shell', 0, 1.55), 'tyc': ('TyCSp', 1, 1), 'aeropuertos': ('2560px-Aerop_arg_2000_logo.svg', 1, 1),
    'speed': ('logo-speed', 1, 1), 'caba': ('Logotipo_de_la_Ciudad_de_Buenos_Aires.svg', .72, 1.5),
    'olimpico': ('Olympic_rings_without_rims.svg', .55, 1.2), 'bcra': ('BCRA_logo.svg', 0, 1),
    'echeverria': ('logo_ee_v2-01', 0, 1.5), 'ciencia': ('Mincienciaarg', 0, 1.4), 'unlam': ('unlam', 0, 1.6),
}
for nombre, (original, piso, ganancia) in LOGOS.items():
    a = np.asarray(Image.open(SITE.parent / 'logos_clientes' / f'{original}.webp').convert('RGBA'), float) / 255
    oscuro = 1 - a[..., :3] @ [.299, .587, .114]
    tinta = np.clip(np.maximum(oscuro * ganancia, piso * (oscuro > .06)), 0, 1) * a[..., 3]
    ys, xs = np.where(tinta > .05)
    tinta = tinta[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    out = np.zeros((*tinta.shape, 4), np.uint8)
    out[..., 3] = (tinta * 255).round()
    logo = Image.fromarray(out)
    logo.thumbnail((480, 240), Image.LANCZOS)
    logo.save(SITE / 'src/assets/clientes' / f'{nombre}.webp', lossless=True)
    print(nombre, logo.size)
