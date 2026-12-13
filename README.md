# Calx

A fast, good-looking calculator for Android with a lot more than four operations.

## Features

- **Basic, Scientific and Programmer** modes with a live result preview as you type
- Percent that behaves like a real calculator (`200 − 10%` = 180), memory keys, Ans, history
- Trig and inverse trig (deg / rad / grad), hyperbolics, logs, roots, powers, factorial, nPr, nCr, mod, EE
- Programmer mode: HEX / DEC / OCT / BIN, AND / OR / XOR / NOT, shifts, 8 to 64-bit word size
- Result in words, with Indian (lakh / crore) or international grouping
- **Unit converter** with 13 categories and a **currency converter** with live rates
- **Tools:** loan EMI, SIP / investment, GST / VAT, discount, tip split, percentages, date calculator, age, BMI, statistics, equation solver, prime and GCD / LCM, Roman numerals
- **Graph plotter** for three functions with pan, pinch-zoom and tracing
- Physics and maths constants you can drop into any calculation
- Five themes, six accent colours, haptics, key sounds, keep-screen-on, swipe to delete, long-press to copy

## Build

The APK is built by the workflow in `.github/workflows/build.yml`.

- Every push to `main` builds an APK you can download from the workflow run.
- Pushing a tag such as `v1.0.0` builds the APK and publishes it on the Releases page.

To build locally you need JDK 17, the Android SDK and Gradle 8.7:

    gradle assembleRelease

## Install

Download `Calx-vX.Y.Z.apk` from the Releases page, open it on your phone and allow
installation if asked.

## Signing

`app/calx.keystore` is a fixed key so updates install over older versions. Replace it
with your own key (and edit `app/build.gradle`) for a private build.
