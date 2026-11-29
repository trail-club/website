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
- **`task_monitor`** is the web GUI (progress, partial execution, failure handling). It also serves the robot's touch-screen page (`/display/`).
- **`run_task`** is a CLI that starts a run, waits for the end and reports the time of each subgoal.

Task definitions in the repository, split from the 2027 rulebook (Rev-1 draft, 2026-10-14):

| Task | Subgoals | Implemented skills (the others pass with `mock`) |
|---|---|---|
| Human Robot Interaction (`human_interaction`) | 30 | navigation, start signal, finding and memorizing guests, free-seat detection, describing a guest, pointing to a seat, doorbell detection, asking name and drink, introducing guests |
| Pick and Place (`pick_and_place`) | 77 | navigation, waiting for the door, recognizing objects on tables and shelves, showing recognized objects |
| General Purpose Service Robot (`gpsr`) | 29 | listening to commands and planning them with an LLM, step-by-step execution, finding / counting / following / guiding people, answering questions, finding / counting / describing objects, pick / place / deliver (needs a manipulation server) |
| Doing Laundry (`doing_laundry`) | 41 | navigation and waiting for the door only |

<div class="placeholder">要確認: 実機でどのタスク・スキルまで通したか。今の README の確認はシミュレーション（Gazebo の RCJO2026 の会場）が中心。実機で通したものがあれば書き、なければ「Tested in simulation」と明記する</div>

For testing in simulation, `e2e:=debug` replaces navigation, perception, doorbell detection and grasping with simulated stand-ins (teleporting the robot, ground-truth detections), so the task logic can be checked quickly. `e2e:=final` (the default) uses Nav2 and the real perception models.

## Requirements

Ubuntu 24.04, ROS 2 Jazzy, Gazebo Harmonic. We use the development container in the repository ([docs/docker.md](https://github.com/trail-club/AhaRobot/blob/main/docs/docker.md)).

- Navigation uses [aha_navigation](/software/aha-navigation/) (Nav2 on a fixed map).
- Skills that use perception need [aha_perception](/software/aha-perception/). In our setup the models (SAM 3.1, Qwen3.8) run on a separate GPU machine (DGX Spark) over SSH.
- GPSR command planning uses an OpenAI-compatible LLM endpoint (`llm_url`, `llm_model`).
- Pick / place / deliver with `e2e:=final` needs a manipulation action server, which this launch file does not start.

## How to use

Inside the development container:

```bash
cd /app/overlay_ws
colcon build --symlink-install --packages-up-to aha_tasks
source install/setup.bash
ros2 launch aha_tasks task.launch.py task:=human_interaction
```

Open the GUI at `http://localhost:8765/` and start the task from there. The launch file starts the RCJO2026 arena in Gazebo, Nav2 on a fixed map, the runner and the GUI.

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
