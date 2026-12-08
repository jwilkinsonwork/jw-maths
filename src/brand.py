# the SucceedEd icon for every page's <head>: browser tab (SVG) and home-screen icon (PNG)
import base64, os
_W = os.path.dirname(os.path.abspath(__file__)) + '/'
_svg = base64.b64encode(open(_W + 'brand_icon.svg', 'rb').read()).decode()
_png = base64.b64encode(open(_W + 'brand_icon_180.png', 'rb').read()).decode()
ICON_LINKS = f'<link rel="icon" type="image/svg+xml" href="data:image/svg+xml;base64,{_svg}"><link rel="apple-touch-icon" href="data:image/png;base64,{_png}"><meta name="theme-color" content="#0F3D45">'
