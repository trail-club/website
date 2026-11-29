---
title: AhaRobot
description: Our robot for RoboCup@Home 2027 OPL, an open-source, low-cost bimanual mobile manipulator, with our own ROS 2 software.
---

<!-- Keep this page consistent with the TDP (S-T3): annex = Hardware / Software, Table 1 = Status. Update when the hardware or the verification status changes. -->

AhaRobot is our robot for the RoboCup@Home 2027 Open Platform League.
It is an open-source bimanual mobile manipulator built from low-cost parts ([AhaRobot](https://arxiv.org/abs/2503.10070); hardware design: [Astra](https://github.com/trail-club/Astra_Hardwares)).
We assembled it and wrote a new ROS 2 software stack for the @Home tasks.
Every model the software uses runs on our own computers; no task step calls a cloud service.

## Hardware

| Part | Specification |
| --- | --- |
| Base | Differential drive <div class="placeholder">motor driver and wheels as built</div> |
| Torso | Vertical lift, 0–1.19 m travel, stepper motor |
| Arms | Two 5-DoF arms with parallel grippers |
| Head | Pan / tilt (2 DoF) with an Intel RealSense D435i RGB-D camera |
| Display | Touch display for subtitles, recognition results and questions |
| Actuators | Feetech STS3215 serial bus servos, driven by Waveshare Servo Driver with ESP32 boards |
| Microphone / speaker | <div class="placeholder">model</div> |
| LiDAR | <div class="placeholder">none yet / model</div> |
| Computing | NVIDIA DGX Spark (SAM 3.1, ViTPose, Qwen3.8-27B, speech models) and a laptop with an NVIDIA RTX 5090 Laptop GPU (ROS nodes) <div class="placeholder">confirm the role of each computer</div> |

## Software

The software runs on Ubuntu 24.04 with ROS 2 Jazzy and is developed and tested in Gazebo Harmonic, in a model of the RoboCup Japan Open 2026 arena.
See [Software](/software/) for the packages.

- **Task framework**: each rulebook task is split into scored subgoals with checkpoints, rollback and partial execution, monitored from a web GUI.
- **Perception**: SAM 3.1 proposes object and person candidates; a VLM (Qwen3.8-27B) labels objects from the competition list, and decides posture and gesture only when rules on body keypoints (ViTPose) are uncertain.
- **Speech**: on-premise speech recognition (Qwen3-ASR) and synthesis (Kokoro); names and drinks are matched against the expected vocabulary.
- **GPSR**: a grammar parser for the official command patterns, and an LLM whose answers are restricted to the arena's locations and objects and checked before execution.
- **Navigation and manipulation**: Nav2 (AMCL, slam_toolbox) and MoveIt 2, with our own plane detection, placing and door opening.

## Status

The robot is still being assembled: the full robot has not yet been driven by ROS, and task-level runs so far are in simulation.

| Capability | Verified on |
| --- | --- |
| Servo calibration, arm and head control | Real arms and head on a tabletop frame |
| Plane detection, placing with MoveIt 2 | Real arms and head on a tabletop frame (3 of 8 trials) |
| Lift trajectory execution | Emulated lift controller board |
| Base, mapping, localization, Nav2 | Simulation only |
| Object and person perception | Simulation images; prompt comparison on real photos |
| Speech recognition and synthesis | Laptop microphone, synthetic and recorded voices |
| GPSR planning | Offline, with the official command generator |
| Entering, door opening, following and guiding | Simulation only |
| Picking and handing over | Simulated substitute only |

Details and measured numbers are in our Team Description Paper ([Publications](/publications/)).
