---
title: Speech recognition with the arena's vocabulary
description: Whisper with a prompt of names, places and objects, and a confirmation step before the robot acts.
order: 10
---

## Problem

In RoboCup@Home, people give the robot spoken commands.
The commands contain rare words, such as people's names and product names, and speakers have different accents.
A single misheard word can send the robot to the wrong place or make it fetch the wrong object.

## Approach

- Speech segments are detected with [Silero VAD](https://github.com/snakers4/silero-vad) and transcribed with Whisper.
- Whisper accepts a text prompt. We give it the task vocabulary: the names, locations and object categories published for the arena. This improves recognition of rare words such as names and product names and reduces the effect of accents.
- The robot shows the transcript on its display and asks the operator to confirm it by tapping the robot's hand before it plans anything.
- The robot speaks with eSpeak (text-to-speech).

## Next step

The confirmed command is passed to the [task planner](/research/task-planning/).
