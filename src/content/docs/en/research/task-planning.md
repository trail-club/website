---
title: Task planning with a typed skill schema
description: An LLM turns a spoken command into a sequence of skills, validated against a schema of the arena's names.
order: 20
---

## Problem

In the General Purpose Service Robot (GPSR) task, the robot receives commands it has not seen before, such as "bring me the lightest object on the shelf".
A large language model (LLM) can interpret such commands, but a free-form answer may name places or objects that do not exist in the arena, or ask for actions the robot cannot do.

## Approach

- The planner turns a command into a sequence of calls to 23 skill functions, such as `go_to_location`, `find_concrete_name_objects`, `count_specific_pose_person`, `pick`, `place`, `guide` and `judge_with_vlm`.
- The LLM produces structured output that is validated against a typed schema of skill names and arguments. Arguments that refer to the arena may only take values from the published lists, and postures, gestures and comparisons such as "biggest" are chosen from fixed sets.
- Parts of a command that cannot be resolved before seeing the scene, such as "the lightest object on the shelf" or "the person wearing a blue shirt", become steps that ask a vision-language model (VLM) at execution time (see [VLM checks](/research/vlm-checks/)).
- Before acting, the robot reads its plan aloud as English sentences, so the operator and referees can follow it.

## Results

With gpt-5.4-mini as the planner, all plans for 41 commands sampled from the official command generator passed schema validation, with an average planning time of 1.65 s.

## Related publications

Our earlier foundation-model system for GPSR: [Self-Recovery Prompting](https://arxiv.org/abs/2309.14425) (ICRA 2024). See also [Publications](/publications/).
