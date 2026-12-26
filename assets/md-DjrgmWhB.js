import{t}from"./CodeLab-iSYo3GL-.js";import{L as e,T as n,X as r,_,_t as a,b,g,ht as c,x as l}from"./modules/shiki-C3jHMz8W.js";import{t as u}from"./split-left-BhXJ_9WP.js";import{ct as d,st as f}from"./index-DZcAdk4m.js";var p={__name:`slides.md__slidev_8`,setup(p){let{$slidev:m,$nav:h,$clicksContext:s,$clicks:i,$page:v,$renderContext:y,$frontmatter:o}=d();return s.setup(),(d,p)=>{let m=t;return e(),_(u,a(n(c(f)(c(o),7))),{code:r(t=>[l(m,{id:`sql-demo-01`,lang:`sql`,title:`Consultas SQL en SQLite WASM`,placeholder:`-- Escribe tus sentencias SQL aquí...`,code:`CREATE TABLE cursos (id INTEGER PRIMARY KEY, nombre TEXT, lenguaje TEXT, alumnos INTEGER);
INSERT INTO cursos VALUES (1, 'Python desde Cero', 'Python', 42);
INSERT INTO cursos VALUES (2, 'DOM Moderno', 'JavaScript', 35);
INSERT INTO cursos VALUES (3, 'TypeScript Pro', 'TypeScript', 28);
INSERT INTO cursos VALUES (4, 'Bases de Datos', 'SQL', 39);

SELECT nombre, lenguaje, alumnos
FROM cursos
WHERE alumnos >= 30
ORDER BY alumnos DESC;`},null,8,[`code`])]),default:r(()=>[p[0]||=g(`h1`,null,`SQL / SQLite en WebAssembly`,-1),p[1]||=g(`p`,null,[b(`Ejecuta consultas reales de `),g(`strong`,null,`SQLite`),b(` en memoria con `),g(`code`,null,`sql.js`),b(`:`)],-1),p[2]||=g(`ul`,null,[g(`li`,null,[b(`Crea tablas, inserta registros y consulta con `),g(`code`,null,`JOIN`),b(` o `),g(`code`,null,`GROUP BY`),b(`.`)]),g(`li`,null,[b(`Cada `),g(`code`,null,`SELECT`),b(` se renderiza automáticamente como tabla interactiva en `),g(`strong`,null,`Preview Visual`),b(`.`)]),g(`li`,null,[b(`Soporta empaquetado local en `),g(`strong`,null,`Modo Offline`),b(`.`)])],-1)]),_:1},16)}}};export{p as default};