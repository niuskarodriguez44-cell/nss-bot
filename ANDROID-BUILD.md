# CubanBot companion APK (branch de compilación)

Esta rama existe solo para que GitHub Actions compile el APK del
[companion oficial de OpenMausBot](https://github.com/milind-soni/OpenMausBot)
(rama `android-release/v1.5.0`, licencia Apache-2.0) contra el escritorio
**CubanBot 0.1.169** que usamos aquí.

- `android/` — copia literal del proyecto oficial Kotlin/Compose.
- `.github/workflows/android-apk.yml` — compila en un runner de GitHub (que sí
  tiene acceso a dl.google.com) y deja el APK en `builds/` de esta misma rama.
- `builds/*.apk` — artefacto firmado con la clave de debug; se instala con
  `adb install`.

No toca `main`. Se borra la rama y desaparece todo.
