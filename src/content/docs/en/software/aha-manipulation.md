---
title: aha_manipulation
description: Right-arm IK, motion planning and trajectory execution with MoveIt 2, analytic pointing and reaching, and a trajectory bridge for the real arms and lifts.
order: 40
repo: https://github.com/trail-club/AhaRobot/tree/main/overlay_ws/src/aha_manipulation
---

<!-- S-W3: written so that another team can reuse it. Keep the same four sections on every package page. -->

## What it does

- **MoveIt 2 configuration for the right arm.** The planning group `right_arm` is the chain from `base_footprint` to the hand (`link_ree`), including the right lift. IK uses KDL, planning uses OMPL (RRTConnect), and the timed trajectories go to the existing `FollowJointTrajectory` controllers (`right_arm_controller`, `lift_controller`). Named poses: `ready`, `standby` and `carry`.
- **RViz operator screen**: plan and execute by dragging the hand marker, with the camera images and a panel for the grippers and lifts. A monitor shows the error between the planned end pose and the actual hand pose.
- **Analytic solvers without MoveIt**, checked against the URDF forward kinematics in unit tests:
  - `pointing.py`: points the hand's x axis at a target (used by `offer_seat` in [aha_tasks](/software/aha-tasks/)).
  - `reaching.py`: puts a horizontal hand at a point, with the fingers opening up and down to hold a door lever (used by `open_door`).
- **Trajectory bridge for the real robot** (`arm_trajectory_bridge.py`): accepts the same `joint_trajectory` topic and `follow_joint_trajectory` action as a JointTrajectoryController and streams position commands to the real arm and lift boards at 50 Hz. It checks position, velocity and acceleration limits before accepting a trajectory, aborts on path or goal tolerance, and stops safely on cancel or lost joint states. For the lifts it compensates the board's own trapezoidal motion profile.

**Status.** Planning, execution and the operator screen are tested in simulation. On the real arms, mounted on a test frame, a test place action (MoveIt planning, execution through the trajectory bridge, and a check with the head camera) was tried on 2026-10-25: the object was put down in 5 of 8 trials and the whole action succeeded in 3. The failures came from joint readings out of range after a board reset, tall obstacles in the arm's path, trajectories over the acceleration limits and the final check missing the object; the limits were adjusted afterwards ([record](https://github.com/trail-club/AhaRobot/blob/main/docs/context/place.md), Japanese). In the task runs of [aha_tasks](/software/aha-tasks/), picking and placing are still replaced by a simulated stand-in. The real robot's shared lift axis is not modelled for MoveIt yet.

## Requirements

Ubuntu 24.04, ROS 2 Jazzy, Gazebo Harmonic, MoveIt 2. We use the development container ([docs/docker.md](https://github.com/trail-club/AhaRobot/blob/main/docs/docker.md)). Install missing dependencies with `rosdep install --from-paths src --ignore-src -r -y`.

## How to use

Inside the development container:

```bash
cd /app/overlay_ws
colcon build --symlink-install --packages-up-to aha_bringup aha_manipulation
source install/setup.bash

# Simulation with MoveIt
ros2 launch aha_bringup sim.launch.py use_manip:=true

# The same with the RViz operator screen
ros2 launch aha_bringup sim.launch.py use_manip:=true manip_rviz:=true
```

In RViz, choose `right_arm` in the MotionPlanning panel, drag the hand marker, then press **Plan** and **Execute**. To add MoveIt to a running simulation: `ros2 launch aha_manipulation manip.launch.py use_sim_time:=true`.

On the real robot, `aha_bringup`'s `arms.launch.py` starts the arm nodes together with the trajectory bridge (`trajectory_bridge:=false` to disable it; `use_<side>_lift:=true` adds the lifts).

Details, limits and services are in the [package README](https://github.com/trail-club/AhaRobot/blob/main/overlay_ws/src/aha_manipulation/README.md) (Japanese) and [docs/interfaces.md](https://github.com/trail-club/AhaRobot/blob/main/docs/interfaces.md#moveit).

## License

Apache-2.0 (declared in `package.xml`). The SRDF builds on the collision settings of the upstream Astra MoveIt configuration; see [THIRD_PARTY.md](https://github.com/trail-club/AhaRobot/blob/main/dependencies/THIRD_PARTY.md).
