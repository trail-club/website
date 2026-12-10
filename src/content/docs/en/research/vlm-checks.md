---
title: VLM checks in the control loop
description: A vision-language model looks at camera images to check grasps and to make decisions that are hard to write as rules.
order: 40
---

## Problem

Some decisions are hard to write as rules but easy to answer from an image: "is the robot holding the cup?", "which shelf does this object belong on?", "is this person wearing a blue shirt?".
For example, the gripper's opening width alone cannot tell whether the right object was picked.

## Approach

Our task programs ask a vision-language model (VLM, gpt-5.4) at three kinds of points:

1. **After each grasp.** The robot moves its wrist and head to a fixed pose in which the gripper is visible from both the hand camera and the head camera, and asks the VLM whether the named object is held. A failed check is reported to the task program, which tries the object again later or moves on to another one. If the VLM cannot be reached, the gripper width is used instead.
2. **Deciding what to pick and where to put it.** The VLM lists the graspable objects on a table, and chooses the shelf for an object by comparing it with the items already on each shelf.
3. **Parts of commands that depend on appearance**, such as a person's clothing (see [task planning](/research/task-planning/)).

## Limitations

Each VLM check adds several seconds and depends on the network connection.
