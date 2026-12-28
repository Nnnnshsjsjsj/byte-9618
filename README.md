# Байт 9618

Practice site for the theory paper (Paper 1) of Cambridge International AS Level Computer Science 9618. The interface is in Russian, the questions are in English, as in the exam.

**Open it: https://nnnnshsjsjsj.github.io/byte-9618/**

Eight chapters are the eight bits of a byte. Score 70% of the marks in a chapter and its switch turns to 1.

## What is inside

- 98 questions, 226 parts, 523 marks across syllabus chapters 1 to 8, each with a mark scheme
- Answers typed in your own words, checked part by part, with retries
- Calculation pads: click bits under their place values, drag numbers into a formula, fill carries, truth tables and trace tables. The pad can do the arithmetic, or leave it to you as in the exam, where calculators are not allowed
- Ten 3D models for chapters 3 and 4: processor, RAM, hard disk, SSD, optical disc, laser printer, microphone and speaker, touchscreen, 3D printer, VR headset. Turn them, step through how they work, click a part to see what it does, then find parts by their function. The processor runs a real four-line program register by register
- Endless converter drills: binary, hex, two's complement, BCD, shifts, masks, file sizes
- Timed mocks at exam pace (1.2 minutes per mark)
- Spaced review: a question comes back after 1, 3, 7 and 16 days, or the next day after a mistake

## How answers are checked

- **Quick check** (default): looks for key terms and exact values from the mark scheme. It does not understand sentences, so compare with the mark scheme and correct the ticks yourself.
- **Claude**: add your own Anthropic API key on the "Как проверяются ответы" page. The key stays in your browser and is sent only to api.anthropic.com.

Progress is stored in the browser.

## Run and test

Static files, no build step.

```
python3 -m http.server
node test/check.js
```

The test recomputes every numeric answer in the bank and checks that each mark scheme gives full marks to a correct answer and none to an empty one.

## 3D models

The models are built by a Blender script, `tools/build_models.py`, and shown with three.js. To rebuild:

```
pip install bpy
python3 tools/build_models.py cpu hdd
```

They are teaching models: colours and sizes are chosen so the parts are easy to tell apart, not to match a real device.

## Design notes

- Practice testing and spaced practice are the two techniques rated most useful in Dunlosky et al. (2013), https://doi.org/10.1177/1529100612453266. That is why the site asks for written answers and brings questions back.
- Colour marks what matters, not decoration: each chapter has one colour, and question pages stay plain. See Désiron and Schneider (2024), https://doi.org/10.3389/fpsyg.2024.1393113.

Questions and mark schemes were written for this site. They are not Cambridge material, and the site is not affiliated with Cambridge. Fonts: Unbounded, Onest and JetBrains Mono, SIL Open Font License. three.js in `vendor/`: MIT License.
