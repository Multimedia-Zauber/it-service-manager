# IT Service Manager

Ein eigenständiger, lokal ausführbarer Reparatur- und Service Manager von Multimedia Zauber. Für kleine IT-Werkstätten, mobile Service-Dienstleister und ICT-Lernprojekte. Keine Server-Datenbank, keine Cloud-Synchronisierung und keine externen Laufzeitbibliotheken.

## Starten / Getting started

1. Lade den Release oder das Repository als ZIP herunter und entpacke es.
2. Öffne `index.html` in einem modernen Browser. Die Dateien `core.js`, `vault.js`, `app.js` und `styles.css` müssen im selben Ordner liegen.
3. Erstelle beim ersten Start einen verschlüsselten Tresor mit einem starken, einzigartigen Passwort (mindestens 12 Zeichen). Speichere das Passwort in einem geeigneten Passwortmanager. Ohne dieses Passwort ist eine Wiederherstellung nicht möglich.
4. Kunden, Geräte und Aufträge erfassen. Regelmässig unter **Tresor & Sicherung** eine verschlüsselte Sicherung herunterladen.

Wenn lokale Dateien oder Web Crypto eingeschränkt sind, im Projektordner einen lokalen Webserver starten:

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Dann `http://localhost:8000` öffnen. Immer dieselbe Browseradresse und dasselbe Browserprofil verwenden; andere Origins oder Dateipfade können einen anderen lokalen Datenspeicher besitzen. Bei Webhosting nur über HTTPS und aus vertrauenswürdiger Quelle betreiben.

## Funktionen / Features

| Bereich | Funktionen |
|---|---|
| Übersicht | offene, abholbereite, abgeschlossene und überfällige Aufträge |
| Kunden | Name, Firma, E-Mail, Telefon, Adresse und Notizen |
| Geräte | Kunde, Gerätetyp, Hersteller, Modell, Seriennummer, mitgeliefertes Zubehör, Notizen |
| Aufträge | fortlaufende Nummer, Kunde/Gerät, Eingang und Fälligkeit, Status, Priorität, Fehlerbeschreibung, Diagnose und Abschluss |
| Arbeitsprotokoll | Datum, Arbeitsschritt, Arbeitsminuten; bearbeiten und löschen |
| Ersatzteile | Beschreibung, Stückzahl und Preis pro Stück |
| Kostenschätzung | Stundensatz × Arbeitsminuten plus Material; CHF auf Rappen gerundet |
| Servicebericht | Druckansicht mit Kunden-/Gerätedaten, Auftrag, Diagnose, Arbeits- und Materialliste; im Browser als PDF speichern |
| Tresor | verschlüsselte lokale Speicherung, Passwortwechsel, manuelle und automatische Sperre, verschlüsselte JSON-Sicherung/Wiederherstellung |
| Oberfläche | Deutsch/Englisch, responsive, Hell- und Dunkelmodus |

### Ablauf

Kunde anlegen → Gerät dem Kunden zuordnen → Reparaturauftrag erstellen → Diagnose und Arbeitsprotokoll erfassen → Ersatzteile ergänzen → Abschluss dokumentieren → Servicebericht drucken oder über den Druckdialog als PDF sichern.

Status: Neu, Diagnose, Wartet, In Arbeit, Abholbereit, Abgeschlossen, Storniert.

Eine Auftragsnummer wird nicht erneut verwendet, wenn ein Auftrag gelöscht wurde. Kunden oder Geräte, die noch von anderen Einträgen referenziert werden, lassen sich nicht versehentlich löschen. Das Löschen von Aufträgen, Arbeits- und Materialeinträgen erfordert eine Bestätigung. Reparaturberichte verwenden die aktuell gespeicherten Daten; sie sind keine unveränderbaren Archivdokumente.

Die berechneten Beträge sind eine unverbindliche Kostenschätzung, ohne MwSt.- oder Rechnungslogik. Für rechtlich relevante Rechnungen, Buchhaltung, steuerliche und datenschutzrechtliche Anforderungen geeignete geprüfte Prozesse verwenden.

## Datenschutz und Sicherheitsmodell / Privacy and security model

- Alle Daten werden lokal im Browser verarbeitet. Im öffentlichen Repository sind ausschliesslich Programmcode und synthetische Testdaten enthalten.
- Der lokale Tresor wird mit der nativen Web Crypto API verschlüsselt: ein nicht exportierbarer AES-GCM-256-Schlüssel, PBKDF2-HMAC-SHA-256 mit 600'000 Iterationen, zufälliges 128-Bit-Salt pro neuem Tresor/Passwortwechsel und zufälliger 96-Bit-IV pro Verschlüsselung. Ein Authentifizierungstag schützt gegen unerkannte Manipulationen. Der Klartext wird nicht in localStorage gespeichert.
- Passwort und Schlüssel werden nicht dauerhaft gespeichert. Nach einem Neuladen muss der Tresor entsperrt werden. Automatische Sperre nach 15 Minuten Inaktivität; noch nicht gespeicherte Formularänderungen werden dabei verworfen.
- Eine verschlüsselte JSON-Sicherung enthält den vollständigen Tresor, nicht das Passwort. Bei Wiederherstellung wird sie erst mit ihrem Passwort entschlüsselt, validiert und nach Bestätigung gespeichert. Nach einem Passwortwechsel neue Sicherung erstellen; alte Sicherungen behalten das frühere Passwort.
- Ein leerer oder fehlerhafter Sicherungsimport überschreibt nicht den bestehenden Tresor. Speicherfehler verhindern das Speichern der Änderung. Nur eine Instanz gleichzeitig bearbeiten; ein Konflikt wird bestmöglich erkannt.
- **Keine Geräte-PINs, Kundenpasswörter, Schlüssel oder Wiederherstellungscodes erfassen.** Entsperrte Daten befinden sich im Arbeitsspeicher und können von Schadsoftware, kompromittierten Browser-Erweiterungen oder einem Angreifer auf dem Gerät gelesen werden. Die App ersetzt keine Betriebssystemverschlüsselung und kein regelmässiges Backup.
- Das Passwort kann nicht zurückgesetzt oder vom Entwickler rekonstruiert werden. Bei Verlust des Passworts sind die damit verschlüsselten Daten nicht mehr zugänglich.
- Die Druckansicht bzw. als PDF gespeicherte Serviceberichte sind nicht automatisch verschlüsselt. Diese Dokumente gesondert schützen und nach geltenden Anforderungen handhaben.
- Kein Mehrbenutzerbetrieb, kein revisionssicheres Archiv, keine automatischen E-Mails, keine Zahlungs- oder Rechnungsabwicklung. Kein unabhängiges Sicherheitsaudit oder Nachweis der Einhaltung eines Datenschutzgesetzes. Vor Einsatz mit realen Kundendaten eigene Anforderungen und Schutzmassnahmen prüfen.
- Browser-Speicher ist begrenzt; Löschung von Browserdaten, ein Gerätewechsel oder ein Browserprofilverlust kann Datenverlust verursachen. Sichere regelmässig verschlüsselte Backups an einem geschützten zweiten Ort.

Technische Referenzen:
- [MDN – AES-GCM parameters](https://developer.mozilla.org/en-US/docs/Web/API/AesGcmParams)
- [OWASP – Password Storage Cheat Sheet, PBKDF2](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)

## Tests

Node.js 20 oder neuer, keine npm-Abhängigkeiten:

```sh
npm run check
npm test
```

Die automatisierten Tests prüfen Datenbeziehungen, Eingabevalidierung, Auftragsnummern, Beträge, Verschlüsselung, zufällige IVs, falsche Passwörter, Manipulationen und Passwortwechsel.

Browsertest mit Python 3.12:

```sh
python -m pip install playwright==1.52.0
python -m playwright install chromium
python tests/ui_test.py
```

GitHub Actions führt beide Testgruppen unter Ubuntu 24.04 aus.

## Version

1.0.0 – erste eigenständige Version.
