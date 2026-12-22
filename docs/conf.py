from pathlib import Path
import sys


sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

project = 'G09 — Récupération du cuivre sous forme de CuSO₄·5H₂O : simulation de la concentration par évaporation et la cristallisation'
author = 'Israa AOUIFI ; Walid KHAOUDI'
copyright = '2026, ' + author
language = 'fr'
extensions = [
    'sphinx.ext.autodoc',
    'sphinx.ext.githubpages',
    'sphinx.ext.mathjax',
    'sphinx.ext.napoleon',
]
autodoc_member_order = 'bysource'
autodoc_typehints = 'description'
napoleon_google_docstring = True
napoleon_numpy_docstring = True
html_theme = 'alabaster'
html_title = project
html_static_path = ['_static']
html_css_files = ['custom.css']
html_theme_options = {
    'fixed_sidebar': True,
    'page_width': '1160px',
    'sidebar_width': '270px',
    'show_powered_by': False,
}
exclude_patterns = ['_build', 'Thumbs.db', '.DS_Store']
nitpicky = True
