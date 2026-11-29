---
title: aha_navigation
description: SLAM with slam_toolbox, and localization and navigation on a fixed map with AMCL and Nav2 (simulation).
order: 30
repo: https://github.com/trail-club/AhaRobot/tree/main/overlay_ws/src/aha_navigation
---

<!-- S-W3: written so that another team can reuse it. Keep the same four sections on every package page. -->

## What it does

Navigation configuration and launch files for AhaRobot.

- **SLAM** (`slam.launch.py`, started by `nav.launch.py`): slam_toolbox in online async mode. Publishes `/map` and `map → odom` from the 2D laser scan `/scan`.
- **Navigation on a fixed map** (`localized_nav.launch.py`): map_server, AMCL and Nav2. Used by [aha_tasks](/software/aha-tasks/) to move between named locations.
- **Demo map** of the RoboCup Japan Open 2026 simulation arena (`maps/rcjo2026.yaml`, 0.05 m/pixel). It is generated from the collision boxes of the walls and furniture in the world, not from a SLAM survey, with a script in the package. The entrance door is left out of the map because it opens and closes; the laser sees it when it is closed.

**Status: tested in simulation only.** The 2D LiDAR (`laser_link`) exists only in the simulated robot model, and the Nav2 settings (0.20 m/s, robot radius 0.40 m) are tuned for simulation, not for the real robot.

<div class="placeholder">要確認: 実機でのナビゲーションの予定と状況（実機の LiDAR、地図づくり、Nav2 の調整）。まだなら上の Status のままでよい。TDP・動画と合わせる</div>

## Requirements

Ubuntu 24.04, ROS 2 Jazzy, Gazebo Harmonic, slam_toolbox and Nav2. We use the development container ([docs/docker.md](https://github.com/trail-club/AhaRobot/blob/main/docs/docker.md)).

## How to use

Inside the development container:

```bash
cd /app/overlay_ws
colcon build --symlink-install
source install/setup.bash

# Simulation with SLAM (builds a map while you drive the robot)
ros2 launch aha_bringup sim.launch.py use_nav:=true
ros2 run aha_bringup teleop_base.sh   # in another shell

# Localization and Nav2 on the fixed map, while the simulation is running
ros2 launch aha_navigation localized_nav.launch.py map:=<path/to/map.yaml> initial_pose:=x,y,yaw
```

Do not start SLAM and the fixed-map navigation at the same time. `navigation:=false` starts only map_server and AMCL.

Regenerate the demo map after changing the world (from the repository root):

```bash
python3 overlay_ws/src/aha_navigation/scripts/generate_demo_map.py
```

Details are in the [package README](https://github.com/trail-club/AhaRobot/blob/main/overlay_ws/src/aha_navigation/README.md) (Japanese) and [docs/interfaces.md](https://github.com/trail-club/AhaRobot/blob/main/docs/interfaces.md).

## License

Apache-2.0 (declared in `package.xml`).
