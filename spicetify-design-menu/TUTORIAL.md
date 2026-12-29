# Installazione di Design Menu (Windows)

## 1. Spotify
Scaricalo da spotify.com, **non** dal Microsoft Store (se ce l'hai, disinstallalo). Accedi, aspetta un minuto e chiudilo.

## 2. Spicetify
Apri PowerShell **normale** (non come amministratore) e incolla:

```
iwr -useb https://raw.githubusercontent.com/spicetify/cli/main/install.ps1 | iex
```

## 3. La mod
Scarica `design-menu.js` nella cartella Download, poi esegui un comando alla volta:

```
mkdir "$env:APPDATA\spicetify\Extensions" -Force
```
```
dir "$env:USERPROFILE\Downloads\design-menu*.js" | sort LastWriteTime | select -Last 1 | copy -Destination "$env:APPDATA\spicetify\Extensions\design-menu.js"
```
```
spicetify config extensions design-menu.js
```
```
spicetify backup apply
```

Apri Spotify: il pulsante **Design** è accanto alla foto profilo (scorciatoia Alt+D).

## Se qualcosa non va
- **Extension not found:** controlla il nome con `dir "$env:APPDATA\spicetify\Extensions"`.
- **Accesso negato in WindowsApps:** hai la versione del Microsoft Store, torna al punto 1.
- **Mod sparita dopo un aggiornamento:** chiudi Spotify, poi `spicetify update` e `spicetify restore backup apply`.

## Disinstallare
```
spicetify restore
```
