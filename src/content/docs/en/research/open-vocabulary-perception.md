---
title: Object recognition from text
description: Finding objects named in commands with SAM 3, without collecting images or training for each object.
order: 30
---

## Problem

A home robot keeps meeting objects it has never seen.
A recognizer trained on a fixed list of objects needs new images and new training whenever the objects change, for example at every competition.

## Approach

- Objects are segmented with SAM 3 from text prompts, such as the name of the object in the command.
- The masks are projected to 3D with the HSR's head RGB-D camera, so the robot knows where the object is.
- Because objects are specified by text, new objects need no image collection or training. During setup we only check the prompt for each object in the arena and add alternative prompts where needed.
- People are found with YOLO (face detection) and Keypoint R-CNN (body pose), which are used to recognize postures, gestures and pointing.

## Where it is used

The segmented point cloud of an object is also used to compute the grasp, and a [VLM check](/research/vlm-checks/) confirms that the right object was picked.
