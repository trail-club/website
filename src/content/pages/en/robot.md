---
title: Toyota HSR and AhaRobot
description: The Toyota HSR is our 2027 RoboCup@Home OPL entry. AhaRobot is a separate research platform.
---

## Toyota HSR (2027 qualification)

The Toyota Human Support Robot (HSR) is the only robot registered for our 2027 RoboCup@Home OPL qualification. Our [qualification video](/#qualification-video) shows the HSR at RoboCup Japan Open 2026.

The competition system uses a shared library of skills for speech, navigation, object recognition, person search, grasping and placing.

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

### Approach

The full technical description is in our [Team Description Paper](/papers/trail-club-tdp-2027.pdf).
Rather than training a separate model for each task, we build the system around general-purpose models that can handle new objects, people and instructions with little task-specific tuning.

![Overview of our system on the HSR. Foundation models (pink) are used for speech recognition, planning, segmentation and checking the robot's own actions; arena knowledge constrains their outputs.](/images/system-overview.svg)

Each RoboCup task is run by a task program that calls a shared library of skills. Two rules guide how we use foundation models:

1. **Tell the model what is known about the arena.** The published names, rooms, furniture and object categories are put into the prompts and restrict the outputs, so the model's answers stay within the arena's vocabulary.
2. **Check every output that leads to a physical action**, by a schema, by the operator, or by a second model that looks at the result.

**Speech recognition.** Speech segments are detected with Silero VAD and transcribed with Whisper. We give Whisper the task vocabulary (names, locations and object categories) as a prompt, which improves recognition of rare words such as names and product names and reduces the effect of accents. The robot shows the transcript on its display and asks the operator to confirm it by tapping the robot's hand before it plans.

**Task planning.** An LLM turns a command into a sequence of calls to 23 skill functions, such as `go_to_location`, `pick`, `place`, `guide` and `judge_with_vlm`. Its structured output is validated against a typed schema: arguments that refer to the arena may only take values from the published lists. Parts of a command that cannot be resolved before seeing the scene, such as "the person wearing a blue shirt", become steps that ask a vision-language model (VLM) at execution time. Before acting, the robot reads its plan aloud. With gpt-5.4-mini as the planner, all plans for 41 commands sampled from the official command generator passed schema validation, with an average planning time of 1.65 s.

**Object recognition.** Objects are segmented with SAM 3 from text prompts, and the masks are projected to 3D with the head RGB-D camera. New objects need no image collection or training; during setup we only check the prompt for each object in the arena. People are found with YOLO (face detection) and Keypoint R-CNN (body pose).

**VLM checks.** After each grasp, the robot shows the gripper to both the hand camera and the head camera and asks a VLM whether the named object is held; if the check fails, the task program tries the object again later or moves on. The VLM also lists the graspable objects on a table, chooses the shelf for an object by comparing it with the items already on each shelf, and judges appearance, such as a person's clothing.

**Limitations.** How the robot moves is still hand-designed: grasps are computed from the segmented point cloud, and each skill's motion is scripted. This works for rigid objects on tables and shelves but not for deformable or articulated objects; for example, folding in Doing Laundry is not implemented yet. Each VLM check adds several seconds and depends on the network connection. Next, we will replace hand-designed skills with general-purpose visuomotor policies learned from diverse robot data.

## AhaRobot (research platform)

AhaRobot is our open-source dual-arm mobile manipulator for domestic service research. It is not part of our 2027 qualification entry.

### Hardware

| Part | Specification |
| --- | --- |
| Base | Differential-drive two-wheel base |
| Torso | Lift |
| Arms | Two arms with grippers |
| Head | Pan / tilt head with an Intel RealSense D435i RGB-D camera |
| Actuators | Feetech STS3215 serial bus servos, driven by an ESP32-based servo driver |
| Computing | NVIDIA DGX Spark (vision-language models, segmentation, speech recognition) and a laptop with an NVIDIA RTX 5090 |

The mechanical design is derived from the open-source [Astra](https://github.com/trail-club/Astra_Hardwares) robot.

### Software

The software runs on Ubuntu 24.04 with ROS 2 Jazzy, and is developed and tested in Gazebo Harmonic.
See [Software](/software/) for the packages and how to use them.

### Abilities

- Navigation: mapping, localization and path planning (slam_toolbox, AMCL, Nav2)
- Manipulation: motion planning for the arms (MoveIt 2)
- Perception: object segmentation and recognition, person detection, placement surface detection
- Human-robot interaction: speech recognition and speech synthesis
- Task execution: tasks split into subgoals with checkpoints and rollback, monitored from a web GUI
