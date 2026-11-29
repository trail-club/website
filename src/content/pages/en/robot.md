---
title: Robots
description: We register two robots for RoboCup@Home 2027 OPL — the Toyota HSR, with which we demonstrate complete tasks, and AhaRobot, an open-source, low-cost bimanual mobile manipulator that we are adopting as our next platform.
---

<!-- Keep this page consistent with the TDP (S-T3): §1.3 = why two robots, annex = hardware / software, Table 2 = AhaRobot status. Update when the hardware or the verification status changes. -->

We register two robots.
The first is the Toyota Human Support Robot (HSR), with which our members have competed since 2020 and with which our video shows complete tasks recorded at RoboCup Japan Open 2026.
The second is [AhaRobot](https://arxiv.org/abs/2503.10070), an open-source bimanual mobile manipulator (hardware design: [Astra](https://github.com/trail-club/Astra_Hardwares)).
Low-cost open-source mobile manipulators have become widely available, but it is not yet known how much of the RoboCup@Home tasks they can perform compared with research platforms such as the HSR; examining this is one aim of our participation.

## HSR

### Hardware

| Part | Specification |
| --- | --- |
| Robot | Toyota HSR <div class="placeholder">model and any sensor changes</div> |
| Base | Omnidirectional base |
| Arm | Telescopic lift and 4-DoF arm with parallel gripper and suction pad; wrist force-torque sensor |
| Head | 2-DoF head with RGB-D and stereo cameras; hand camera |
| Other | Laser range finder, IMU, display, microphone array, speaker, emergency stop |
| Computing | Laptop with Intel Core i9 (14th gen.) and NVIDIA RTX 4090 Laptop GPU mounted on the HSR; OpenAI API for the planner and VLM queries <div class="placeholder">confirm the laptop</div> |

### Software

ROS 1 Noetic. Each task is a task program that calls a shared library of skills.

- **Speech**: Silero VAD and Whisper with the task vocabulary as a prompt; the operator confirms the transcript by pushing the robot's hand.
- **Planning**: an LLM turns a command into calls to 23 typed skills, with the arena's names listed in the prompt; the robot reads its plan aloud before acting.
- **Objects**: SAM 3 segments objects from text prompts; a VLM proposes new prompts when none match and filters look-alike products.
- **VLM checks**: after a grasp, a VLM checks from the cameras whether the named object is held, with the gripper opening as fallback; a VLM also chooses the shelf area for an object.

## AhaRobot

### Hardware

| Part | Specification |
| --- | --- |
| Design | Built from the open-source design of Cui et al.; 16 DoF, about 550 × 500 × 1550 mm, 51 kg |
| Base | Differential drive with two BLDC motors and a caster <div class="placeholder">motor driver and wheels as built</div> |
| Torso | Belt-driven vertical lift, 0–1.19 m travel |
| Arms | Two SCARA-like arms with grippers, 750 mm planar reach and 1.5 kg payload per arm |
| Head | Pan / tilt (2 DoF) with an Intel RealSense D435i RGB-D camera |
| Display | Touch display for subtitles, recognition results and questions |
| Actuators | Feetech STS3215 serial bus servos, driven by Waveshare Servo Driver with ESP32 boards |
| Microphone / speaker | <div class="placeholder">model</div> |
| Computing | NVIDIA DGX Spark (SAM 3.1, ViTPose, Qwen3.8-27B, speech models) and a laptop with an NVIDIA RTX 5090 Laptop GPU; no cloud service |

### Software

Our new ROS 2 Jazzy stack, developed and tested in Gazebo Harmonic in a model of the RoboCup Japan Open 2026 arena.
See [Software](/software/) for the packages.

- **Task framework**: each rulebook task is split into scored subgoals with checkpoints, rollback and partial execution, monitored from a web GUI.
- **Perception**: SAM 3.1 proposes object and person candidates; a VLM (Qwen3.8-27B) labels objects from the competition list, and decides posture and gesture only when rules on body keypoints (ViTPose) are uncertain.
- **Speech**: on-premise speech recognition (Qwen3-ASR) and synthesis (Kokoro); names and drinks are matched against the expected vocabulary.
- **GPSR**: a grammar parser for the official command patterns, and an LLM whose answers are restricted by a schema to the arena's locations and objects and checked before execution.
- **Navigation and manipulation**: Nav2 and MoveIt 2, with our own plane detection, placing and door opening.

### Status

AhaRobot is still being assembled: the full robot has not yet been driven by ROS, and task-level runs so far are in simulation.

| Capability | Verified on |
| --- | --- |
| Servo calibration, arm and head control | Real arms and head on a tabletop frame |
| Plane detection, placing with MoveIt 2 | Real arms and head on a tabletop frame (3 of 8 trials) |
| Lift trajectory execution | Emulated lift controller board |
| Base, mapping, localization, Nav2 | Simulation only |
| Object and person perception | Simulation images |
| Speech recognition and synthesis | Laptop microphone |
| GPSR planning | Offline, with the official command generator |
| Entering, door opening, following and guiding | Simulation only |

Details and measured numbers are in our Team Description Paper ([Publications](/publications/)).
