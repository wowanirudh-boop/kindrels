# Main menu backdrop

The live blur recalculated across most of the window whenever the world or menu changed.
The main menu now samples one completed world frame per opening at a quarter of the width
and height. It blurs that image once where canvas filters are supported. Other browsers
apply the blur to the snapshot in CSS. The world keeps running outside the panel.
Closing the dialog releases its canvas. Reopening it samples the current scene.

In Chromium with software graphics at 1280 × 720, keyboard navigation measured 24–36 frames
per second before and 60 after. In the last 12-opening comparison, the median time from
the key press to the second animation frame went from 25.5 to 33.5 ms. The backdrop
stays still while open and omits the faint outlines of the HUD behind the panel.
