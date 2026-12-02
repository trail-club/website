---
title: aha_tasks
description: Subgoal-based task execution with checkpoints, rollback and a web GUI, plus RoboCup@Home 2027 task definitions.
order: 10
repo: https://github.com/trail-club/AhaRobot/tree/main/overlay_ws/src/aha_tasks
---

<!-- S-W3: written so that another team can reuse it. Keep the same four sections on every package page. -->

## What it does

`aha_tasks` runs a RoboCup@Home task as a sequence of **subgoals** and shows the progress in a web GUI.

- **Task definitions** are JSON files (`config/<task>.json`): named locations on the map, the initial task memory, vocabulary (names, drinks, …), the skill that implements each step, and the subgoals with their maximum points from the score sheet. Unknown keys and invalid values are rejected at start-up.
- **`task_runner`** executes the subgoals in order and publishes the task state.
  - *Partial execution*: subgoals that are not selected are skipped, and their expected result (`mock`) is written to the task memory, so you can run one part of a task on its own. Skills that are not implemented yet are passed the same way.
  - *State sync*: before a skill runs, the robot moves with Nav2 if its real position differs from the position in the task memory.
  - *Rollback*: when a subgoal fails, the task memory and the robot position go back to the state before that subgoal.
  - *Failure policy*: `pause` (choose retry / rollback / skip / abort in the GUI), `retry`, `skip` or `abort`.
- **`task_monitor`** is the web GUI (progress, partial execution, failure handling). It also serves the robot's touch-screen page (`/display/`), which shows what the robot says and asks touch questions such as the start signal.
- **`run_task`** is a CLI that starts a run, waits for the end and reports the time of each subgoal.

**Status.** Whole task runs are tested in simulation (the RoboCup Japan Open 2026 arena in Gazebo). Parts of the system have been tried on the real hardware; see [aha_perception](/software/aha-perception/) and [aha_manipulation](/software/aha-manipulation/). Steps marked *not implemented* below pass with their `mock` result, so the rest of the task can still be run.

## Tasks

Each task is split from the 2027 rulebook (Rev-1 draft, 2026-10-14). The time limit of each task is 7 minutes.

### Human Robot Interaction (`human_interaction`, 30 subgoals)

The robot welcomes two guests and introduces them to each other.

1. **Start**: waits for the referee's start signal on the touch screen.
2. **For each guest**: waits for the doorbell (sound event detection), goes to the entrance and opens the door, approaches the guest, asks their name and favourite drink, and memorizes their appearance with the VLM. It then guides the guest to the living room, finds a free seat (seat candidates measured on setup day; a seat is taken when a person is seen within 0.8 m) and points to it with the right arm.
3. **Second guest only**: describes the first guest's appearance to the second guest (up to four features, only those that most of three views agree on).
4. **Introduction**: looks for both guests by turning the head (they are matched by appearance, so changed seats do not matter) and tells each one the other's name and drink.
5. **Bag**: asks the host for guidance.

Not implemented: receiving the guest's bag, following the host and dropping the bag.

Names and drinks are recognized with Qwen3-ASR using the task vocabulary as hotwords. The answer is matched against the vocabulary, the robot asks again once when nothing matches, and it does not read the answer back (the rulebook deducts points for confirmation).

### Pick and Place (`pick_and_place`, 77 subgoals)

The robot clears and sets a table: trash to the bin, tableware into the dishwasher, objects onto the shelf by category, and breakfast items onto the table.

Implemented: waiting for the entrance door to open, navigation, recognizing the objects on tables and surfaces, recognizing the shelf and its categories, and showing each recognized object on the touch screen.

Not implemented in this task: picking, placing, operating the dishwasher, opening the milk and pouring. The task runs end to end with these steps passed by `mock`.

### General Purpose Service Robot (`gpsr`, 29 subgoals)

The robot receives three spoken commands, plans them together and executes them.

1. **Listening**: asks for each command and reads it back ("I heard: … Is that correct?"). On "no" or silence it asks again, then asks a custom operator, following the rulebook's limits.
2. **Planning**: commands that follow the official [command generator](https://github.com/RoboCupAtHome/CommandGenerator) patterns are parsed with a grammar. Other wording goes to an LLM (Qwen3.8 on our GPU server) that answers in a JSON schema restricted to known locations, objects and people descriptions. The plan is checked (for example, the robot holds one object at a time and must find a person before guiding them), errors are sent back to the LLM to fix, and the steps of the three commands are reordered to shorten the travel distance.
3. **Execution**: up to 20 steps, each run by a skill: navigate, find / count / describe objects, pick / place / deliver an object, find a person by name, gesture, pose or clothing, count people, follow or guide a person, answer a question and tell information.
4. **Report**: returns to the instruction point and reports the result of each command.

All skills are implemented. Pick, place and deliver need a manipulation action server, which this task's launch file does not start.

### Doing Laundry (`doing_laundry`, 41 subgoals)

The robot takes clothes out of the washing machine, carries the basket to a table, and folds and stacks six pieces of clothing.

Implemented: waiting for the door and navigation only. Handling the washing machine and the clothes is not implemented yet.

### Door opening (`door_opening`)

A practice task for the Finals exit door: opening a lever-handle door by pushing it. The same `open_door` skill opens the entrance door in Human Robot Interaction by pulling.

1. Fits a vertical plane to the head depth point cloud to find the door, and finds the lever in front of it.
2. Lines up with the door, grasps the lever with the arm on the lever side (the solver is in [aha_manipulation](/software/aha-manipulation/)) and presses it down with the lift until it stops.
3. *Push*: pushes the lever forward, checks that the latch is open, folds the arms and pushes the door open with the body. *Pull*: pulls the door along the arc around the hinge while backing up, switches to the other arm at 46° and opens it to 77°.
4. Checks that the way is clear (push) or that the door is open (pull).

Tested in simulation only. Localization on the real robot, which the skill uses to keep its heading, is not decided yet.

## Requirements

Ubuntu 24.04, ROS 2 Jazzy, Gazebo Harmonic. We use the development container in the repository ([docs/docker.md](https://github.com/trail-club/AhaRobot/blob/main/docs/docker.md)).

- Navigation uses [aha_navigation](/software/aha-navigation/) (Nav2 on a fixed map).
- Skills that use perception or speech need [aha_perception](/software/aha-perception/). In our setup the models (SAM 3.1, Qwen3.8, ASR, TTS) run on a separate GPU machine (DGX Spark) over SSH.
- GPSR command planning uses an OpenAI-compatible LLM endpoint (`llm_url`, `llm_model`).

For testing in simulation without these, `e2e:=debug` replaces navigation, perception, doorbell detection and grasping with simulated stand-ins (teleporting the robot, ground-truth detections, scripted guest answers). `e2e:=final` (the default) uses Nav2 and the real perception models.

## How to use

Inside the development container:

```bash
cd /app/overlay_ws
colcon build --symlink-install --packages-up-to aha_tasks
source install/setup.bash
ros2 launch aha_tasks task.launch.py task:=human_interaction
```

Open the GUI at `http://localhost:8765/` and start the task from there. The launch file starts the arena in Gazebo, Nav2 on a fixed map, the runner and the GUI. Use `task:=pick_and_place`, `gpsr` or `doing_laundry` for the other tasks.

Run only some subgoals and report the time of each (in a second shell):

```bash
ros2 launch aha_tasks task.launch.py task:=human_interaction people:=true guests:=true e2e:=debug headless:=true
ros2 run aha_tasks run_task --subgoals 'guest1.*' --on-failure skip --output /tmp/run.json
```

Check a task definition and a selection without ROS (from the repository root):

```bash
PYTHONPATH=overlay_ws/src/aha_tasks python3 overlay_ws/src/aha_tasks/scripts/task_runner \
  --config overlay_ws/src/aha_tasks/config/human_interaction.json --dry-run --subgoals 'guest2.*'
```

To add a task, write a JSON file in `config/`. To add a skill, implement a class and reference it as `"module:Class"` in the task definition. All launch arguments, skills and ROS interfaces are in the [package README](https://github.com/trail-club/AhaRobot/blob/main/overlay_ws/src/aha_tasks/README.md) (Japanese) and [docs/interfaces.md](https://github.com/trail-club/AhaRobot/blob/main/docs/interfaces.md).

## License

Apache-2.0 (declared in `package.xml`).
