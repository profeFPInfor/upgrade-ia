// Valida una skill contra las reglas de la Sección 4.1 de Skills_documentacion.md:
//   - frontmatter YAML delimitado por ---
//   - name: 1-64 caracteres, minusculas/digitos/guiones, sin guiones al inicio,
//     final o consecutivos, y coincidente con el nombre del directorio padre
//   - description: 1-1024 caracteres
//   - cuerpo de instrucciones no vacio
// Uso: node Skills/validar_skill.js <ruta/SKILL.md>
const fs = require('fs');
const path = require('path');

const file = process.argv[2];
if (!file) {
  console.error('Uso: node Skills/validar_skill.js <ruta/SKILL.md>');
  process.exit(2);
}

const texto = fs.readFileSync(file, 'utf8');
const errores = [];

// 1. Frontmatter
const m = texto.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
if (!m) {
  errores.push('Falta el frontmatter YAML delimitado por lineas ---');
} else {
  const fm = m[1];
  const cuerpo = m[2].trim();

  // Parser minimo de frontmatter (soporta valor simple y bloque plegado ">")
  const campos = {};
  const lineas = fm.split(/\r?\n/);
  for (let i = 0; i < lineas.length; i++) {
    const mm = lineas[i].match(/^([A-Za-z_-]+):\s*(.*)$/);
    if (!mm) continue;
    let valor = mm[2];
    if (valor === '>' || valor === '|' || valor === '') {
      const partes = [];
      while (i + 1 < lineas.length && /^\s+\S/.test(lineas[i + 1])) {
        i++;
        partes.push(lineas[i].trim());
      }
      valor = partes.join(' ');
    }
    campos[mm[1]] = valor.trim();
  }

  // 2. name
  const name = campos.name;
  if (!name) {
    errores.push('Falta el campo obligatorio "name"');
  } else {
    if (name.length < 1 || name.length > 64) {
      errores.push(`"name" debe tener entre 1 y 64 caracteres (tiene ${name.length})`);
    }
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name)) {
      errores.push('"name" solo admite minusculas, digitos y guiones, sin guiones al inicio, al final ni consecutivos');
    }
    const dirPadre = path.basename(path.dirname(path.resolve(file)));
    if (name !== dirPadre) {
      errores.push(`"name" (${name}) debe coincidir con el nombre del directorio padre (${dirPadre})`);
    }
  }

  // 3. description
  const desc = campos.description;
  if (!desc) {
    errores.push('Falta el campo obligatorio "description"');
  } else if (desc.length < 1 || desc.length > 1024) {
    errores.push(`"description" debe tener entre 1 y 1024 caracteres (tiene ${desc.length})`);
  }

  // 4. cuerpo con instrucciones
  if (!cuerpo) {
    errores.push('El SKILL.md no contiene instrucciones tras el frontmatter');
  }
}

// Resultado
console.log(`Validando: ${file}`);
if (errores.length === 0) {
  console.log('  [OK] frontmatter YAML presente');
  console.log('  [OK] name valido y coincide con el directorio');
  console.log('  [OK] description dentro de 1-1024 caracteres');
  console.log('  [OK] cuerpo de instrucciones no vacio');
  console.log('RESULTADO: SKILL.md VALIDA');
  process.exit(0);
} else {
  errores.forEach((e) => console.log(`  [FALLO] ${e}`));
  console.log(`RESULTADO: SKILL.md NO VALIDA (${errores.length} error(es))`);
  process.exit(1);
}
