import{t}from"./CodeLab-CCddb5Uj.js";import{L as e,T as n,X as r,_,_t as a,b,g,ht as c,x as l}from"./modules/shiki-C3jHMz8W.js";import{t as u}from"./split-left-DoPtev63.js";import{ct as d,st as f}from"./index-DIFyaZfm.js";var p={__name:`slides.md__slidev_3`,setup(p){let{$slidev:m,$nav:h,$clicksContext:s,$clicks:i,$page:v,$renderContext:y,$frontmatter:o}=d();return s.setup(),(d,p)=>{let m=t;return e(),_(u,a(n(c(f)(c(o),2))),{code:r(t=>[l(m,{id:`py-plot-01`,lang:`python`,title:`Onda senoidal con matplotlib`,packages:`matplotlib,numpy`,code:`import numpy as np
import matplotlib.pyplot as plt

x = np.linspace(0, 2 * np.pi, 100)
y = np.sin(x)

plt.figure(figsize=(5, 3))
plt.plot(x, y, color='#38bdf8', linewidth=2.5)
plt.title('f(x) = sin(x)')
plt.grid(True, alpha=0.3)
plt.show()
print('Gráfica generada con éxito')`},null,8,[`code`])]),default:r(()=>[p[0]||=g(`h1`,null,[b(`Gráficas con `),g(`code`,null,`matplotlib`)],-1),p[1]||=g(`p`,null,[b(`La plantilla `),g(`code`,null,`split-left`),b(` invierte el orden para dar protagonismo al laboratorio.`)],-1),p[2]||=g(`ul`,null,[g(`li`,null,[b(`Declara `),g(`code`,null,`packages="matplotlib,numpy"`),b(` en el `),g(`code`,null,`<CodeLab />`),b(`.`)]),g(`li`,null,[b(`Al llamar `),g(`code`,null,`plt.show()`),b(`, la gráfica aparece en `),g(`strong`,null,`Preview Visual`),b(`.`)]),g(`li`,null,`Arrastra el divisor central si quieres agrandar la gráfica durante la clase.`)],-1)]),_:1},16)}}};export{p as default};