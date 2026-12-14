# Purqr

A browser-based QR code generator where a user types a URL, customizes the QR Design, previews it live, and exports it to an image file.

## Language

**Design**:
The rendered QR appearance — dots, corners, background, logo, shadow, and shape — as seen in the Preview or in an Export.
_Avoid_: style, look, theme

**Customization**:
The user-editable settings that determine the Design.
_Avoid_: options, config

**Preview**:
The live rendering of the Design on the page.
_Avoid_: canvas, output

**Export**:
A downloaded or copied artifact of the Design (PNG, SVG, PDF, clipboard image).
_Avoid_: download, file

**Template**:
A named preset Customization applied as a starting point.
_Avoid_: theme, preset
