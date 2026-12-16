# the SucceedEd icon for every page's <head>: browser tab (SVG) and home-screen icon (PNG)
import base64, os
_W = os.path.dirname(os.path.abspath(__file__)) + '/'
_svg = base64.b64encode(open(_W + 'brand_icon.svg', 'rb').read()).decode()
_png = base64.b64encode(open(_W + 'brand_icon_180.png', 'rb').read()).decode()
ICON_LINKS = f'<link rel="icon" type="image/svg+xml" href="data:image/svg+xml;base64,{_svg}"><link rel="apple-touch-icon" href="data:image/png;base64,{_png}"><meta name="theme-color" content="#0F3D45">'
# Which school this page is for. A school's own embed code sets window.__SC; a lesson opened inside the home page reads its parent's.
# Requests to the live class script then carry ?sc=<school>. The first school ("s1", or none) sends nothing extra: its pages work as before.
SC_SHIM = (r'<script>(function(){var s="";try{s=window.__SC||"";if(!s&&window.parent!==window)s=window.parent.__SC||"";}catch(e){}'
  r'try{if(s)sessionStorage.setItem("jw-sc",s);else s=sessionStorage.getItem("jw-sc")||"";}catch(e){}window.__SC=String(s).toLowerCase().replace(/[^a-z0-9]/g,"");'
  r'var cur=function(){var x=String(window.__SC||"").toLowerCase().replace(/[^a-z0-9]/g,"");return x==="s1"?"":x;},'
  r'hit=function(u){return typeof u==="string"&&(/script\.google\.com\/macros\//.test(u)||/\/exec(\?|$)/.test(u));},'
  r'add=function(u){var x=cur();return !x||/[?&]sc=/.test(u)?u:u+(u.indexOf("?")>=0?"&":"?")+"sc="+encodeURIComponent(x);};var f=window.fetch;'
  r'if(f)window.fetch=function(u,o){try{if(cur()){if(hit(u))u=add(u);else if(u&&u.url&&hit(u.url))u=new Request(add(u.url),u);}}catch(e){}return f.call(this,u,o);};'
  r'var b=navigator.sendBeacon&&navigator.sendBeacon.bind(navigator);if(b)navigator.sendBeacon=function(u,d){try{if(cur()&&hit(u))u=add(u);}catch(e){}return b(u,d);};})();</script>')
ICON_LINKS = ICON_LINKS + SC_SHIM
