# Flujos de trabajo: instalación y primeros pasos

## Contenido

Para trabajar con un flujo de código basado en ramas solo hacen falta **Git** y una cuenta en una plataforma como GitHub. Lo demás (CI, despliegue) se configura en el repositorio.

### Requisitos

- Git instalado: ver la [documentación oficial de Git](https://git-scm.com/downloads).
- Una cuenta de GitHub y un repositorio al que tengas acceso.
- Opcional: GitHub Desktop, si prefieres interfaz gráfica.

Comprueba la instalación:

```bash
git --version
```

Resultado esperado (el número cambia según tu equipo): `git version 2.43.0`.

### Primer uso: rama, commit y fusión

Prueba hecha en local con **Git 2.43.0** (Linux), el 10-dic-2026. No usa GitHub, solo un repositorio temporal:

```bash
git init -b main demo && cd demo
echo hola > a.txt
git add . && git commit -m "chore: primer commit"

git checkout -b feature/ejemplo
echo mas >> a.txt
git commit -am "feat: añade ejemplo"

git checkout main
git merge --no-ff feature/ejemplo -m "Merge feature/ejemplo"
git branch -d feature/ejemplo
git log --oneline --graph
```

Resultado esperado: un historial con la rama fusionada.

```text
*   1203266 Merge feature/ejemplo
|\
| * 436ec41 feat: añade ejemplo
|/
* 69a2cd3 chore: primer commit
```

Los identificadores de los commits serán distintos en tu equipo.

### El mismo ciclo con un repositorio remoto

```bash
git checkout main && git pull
git checkout -b feature/nombre-descriptivo
# ...cambios...
git add . && git commit -m "feat: descripción corta"
git push -u origin feature/nombre-descriptivo
```

Después se abre el pull request desde la web de GitHub. El flujo completo está descrito en [GitHub Flow](https://docs.github.com/es/get-started/using-github/github-flow). Para un tutorial desde cero, mira [el del repositorio](../../docs/trabajoColaborativo/README.md).

## Antes de abrir el pull request

- [ ] Los comandos se han probado y indican la versión.
- [ ] Las afirmaciones enlazan a una fuente primaria.
- [ ] No hay claves, tokens ni datos personales.
- [ ] Solo he modificado este fichero.
