---
title: Approach
description: How our system on the Toyota HSR uses general-purpose foundation models for household tasks.
---

<!--
S-W1 / CfP: "descriptions of approaches and scientific achievements", for a broad audience.
Everything here must match the submitted TDP (S-T3): public/papers/trail-club-tdp-2027.pdf
-->

Our laboratory works on deep learning and on robotics as an application of deep learning.
We aim at general-purpose robots that can carry out many kinds of tasks in many kinds of homes.
In RoboCup@Home we test this aim on household tasks: rather than training a separate model for each task, we build our system around general-purpose models that can handle new objects, people and instructions with little task-specific tuning.

The pages below describe the system that ran on our Toyota HSR at RoboCup Japan Open 2026, the robot we registered for RoboCup@Home 2027.
The full technical description is in our [Team Description Paper](/papers/trail-club-tdp-2027.pdf).

![Overview of our system on the HSR. Four parts are foundation models: Whisper for speech recognition, the LLM planner for planning, SAM 3 for segmentation, and VLM checks of the robot's own actions. Arena knowledge constrains their outputs.](/images/system-overview.svg)

## Two rules for using foundation models

Each RoboCup task is run by a task program that calls a shared library of skills: speech, navigation to named places, text-prompted object segmentation, person search, grasping and placing.
Two rules guide how we use foundation models in it.

1. **Tell the model what is known about the arena.** The published names, rooms, furniture and object categories are put into the prompts and restrict the outputs. The model's general knowledge is used to interpret what it hears and sees, while its answers stay within the arena's vocabulary.
2. **Check every output that leads to a physical action.** Before the robot acts, a model's output is checked by a schema, by the operator, or by a second model that looks at the result.

## Related research

Our earlier work includes a data-driven room-tidying system with a mobile manipulator at WRS 2020 ([Advanced Robotics, 2022](https://doi.org/10.1080/01691864.2022.2114297)) and a foundation-model system for GPSR ([Self-Recovery Prompting, ICRA 2024](https://arxiv.org/abs/2309.14425)).
More papers are listed on [Publications](/publications/).

## Contributions to the community

- **Shared robot data and models.** Our laboratory contributed real-robot data to the [Open X-Embodiment](https://doi.org/10.1109/ICRA57147.2024.10611477) dataset and its cross-embodiment policies, and took part in HSRT-X, a community effort to train a robot foundation model from HSR data collected by several RoboCup@Home teams. With open datasets and models of this kind, teams can use shared data and learned policies without collecting everything themselves.
- **Courses open to everyone.** Our laboratory's [public AI and data science courses](https://weblab.t.u-tokyo.ac.jp/en/lecture/overview/), offered since 2014, had reached about 150,000 participants in total by July 2026. They include an [online robot system tutorial](https://matsuolab.github.io/roomba_hack_course/course/) and, since 2025, Physical AI courses. Several of our team members joined RoboCup@Home through these programs.

## Limitations and next steps

Foundation models in our system decide what to do and check the outcome, but how the robot moves is still hand-designed: grasps are computed from the shape of the segmented point cloud, and each skill's motion is scripted.
This works for rigid objects on tables and shelves, but not for deformable or articulated objects; for example, folding clothes in Doing Laundry is not implemented yet.
Next, we will replace hand-designed skills with general-purpose visuomotor policies learned from diverse robot data, and let the planner replan from what the robot observes.
We will also work on real2sim2real (rebuilding real scenes in simulation, learning there, and transferring back to the robot) and code as policy (having an LLM write the robot's control code), toward a more comprehensive and versatile system.
