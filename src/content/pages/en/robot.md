---
title: Toyota HSR and AhaRobot
description: The Toyota HSR is our 2027 RoboCup@Home OPL entry. AhaRobot is a separate research platform.
---

## Toyota HSR (2027 qualification)

The Toyota Human Support Robot (HSR) is the only robot registered for our 2027 RoboCup@Home OPL qualification. Our [qualification video](/#qualification-video) shows the HSR at RoboCup Japan Open 2026.

The competition system uses a shared library of skills for speech, navigation, object recognition, person search, grasping and placing.
See [Approach](/research/) for how it works.

| Part | Specification |
| --- | --- |
| Robot | Toyota HSR |
| External computer | Lenovo Legion Pro 7 laptop (14th Gen. Intel Core i9, NVIDIA GeForce RTX 4090 Laptop GPU) mounted on the back of the HSR |
| Cloud computing | OpenAI API (gpt-5.4-mini for planning, gpt-5.4 for VLM checks), accessed over the internet from the laptop |

Software (our own components are marked with *):

- Platform: ROS 1 Noetic; task programs and skill library*
- Speech: Silero VAD, Whisper; command confirmation*; eSpeak (text-to-speech)
- Planning and VLM: gpt-5.4-mini (planner) and gpt-5.4 (VLM) via the OpenAI API; skill-based planner*
- Perception: SAM 3 segmentation service*, YOLO (face detection), Keypoint R-CNN (body pose); gesture and pointing recognition*, VLM checks*; realtime_urdf_filter (self-filtering of depth)
- Manipulation: grasping with VLM verification*, placing*
- Navigation: emcl2, HSR navigation stack

## AhaRobot (research platform)

AhaRobot is a low-cost dual-arm mobile manipulator whose hardware design was published as open source by its developers ([project page](https://aha-robot.github.io/), [hardware files](https://github.com/hilookas/Astra_Hardwares), [paper](https://arxiv.org/abs/2503.10070)). We are building our own AhaRobot from this design for domestic service research. It is not part of our 2027 qualification entry.

### Hardware

| Part | Specification |
| --- | --- |
| Base | Differential-drive two-wheel base |
| Torso | Lift |
| Arms | Two arms with grippers |
| Head | Pan / tilt head with an Intel RealSense D435i RGB-D camera |
| Actuators | Feetech STS3215 serial bus servos, driven by an ESP32-based servo driver |
| Computing | NVIDIA DGX Spark (vision-language models, segmentation, speech recognition) and a laptop with an NVIDIA RTX 5090 |

### Software

The software runs on Ubuntu 24.04 with ROS 2 Jazzy, and is developed and tested in Gazebo Harmonic.

### Abilities

- Navigation: mapping, localization and path planning (slam_toolbox, AMCL, Nav2)
- Manipulation: motion planning for the arms (MoveIt 2)
- Perception: object segmentation and recognition, person detection, placement surface detection
- Human-robot interaction: speech recognition and speech synthesis
- Task execution: tasks split into subgoals with checkpoints and rollback, monitored from a web GUI
