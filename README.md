# Meu Tchan

App de casal (Android). 

- `web/` — o "miolo" do app (HTML/JS). O app instalado baixa daqui as atualizações (`web/version.json` + verificação sha256).
- `android/` — código nativo (Java, layouts, manifest). Mudanças aqui precisam de APK novo.
- `MAPA.md` — mapa do código: o que cada arquivo faz.

O app lê as atualizações de: https://raw.githubusercontent.com/Toitadinho/meutchan/main/web/
