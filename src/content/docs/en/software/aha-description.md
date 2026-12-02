---
title: aha_description
description: URDF / xacro model of AhaRobot with the mobile base, sensors, touch display and ros2_control configuration.
order: 50
repo: https://github.com/trail-club/AhaRobot/tree/main/overlay_ws/src/aha_description
---

<!-- S-W3: written so that another team can reuse it. Keep the same four sections on every package page. -->

## What it does

The robot model of AhaRobot (`urdf/aha_robot.urdf.xacro`). It builds on the upstream Astra arm and lift model and adds:

- a differential-drive mobile base,
- the sensors: head RGB-D camera, left and right wrist cameras, and a 2D LiDAR (simulation only),
- the touch display and its 3D-printed mounting parts,
- the ros2_control configuration used by the controllers in simulation.

Main xacro arguments:

| Argument | Default | Meaning |
|---|---|---|
| `sim` | `true` | Model for simulation. `false` is the model of the real robot |
| `cameras` | same as `sim` | Add the camera sensors |
| `lidar` | same as `sim` | Add the 2D LiDAR (the real robot has none yet) |
| `display` | same as `sim` | Add the touch display and its mount |
| `initial_lift` | `0.0` | Initial lift height (m) |

The display mount parts are STL files in `meshes/display_mount` (mm). The same files are used for 3D printing and for the URDF, and each part fits a 180 mm printer bed.

Known limits: some wheel and caster dimensions are estimated, and the lift is modelled as two axes (left and right) while the real robot has one shared axis. The real robot's URDF has no wrist-camera TF and no LiDAR.

## Requirements

Ubuntu 24.04, ROS 2 Jazzy. We use the development container ([docs/docker.md](https://github.com/trail-club/AhaRobot/blob/main/docs/docker.md)), which links the upstream `astra_description` submodule into the workspace.

## How to use

Inside the development container:

```bash
cd /app/overlay_ws
colcon build --symlink-install
source install/setup.bash

# Show the model in RViz (the real robot's model by default; sim:=true for the simulation model)
ros2 launch aha_description view_robot.launch.py

# Spawn the robot with its controllers in Gazebo
ros2 launch aha_bringup sim.launch.py
```

Use the model in your own launch file with `xacro aha_robot.urdf.xacro sim:=true display:=false`.

Details are in the [package README](https://github.com/trail-club/AhaRobot/blob/main/overlay_ws/src/aha_description/README.md) and the [package list with its limits](https://github.com/trail-club/AhaRobot/blob/main/overlay_ws/README.md) (Japanese).

## License

Apache-2.0 (declared in `package.xml`). The model includes a patched copy of the upstream Astra description (`package.xml`: BSD); see [THIRD_PARTY.md](https://github.com/trail-club/AhaRobot/blob/main/dependencies/THIRD_PARTY.md) for the upstream sources and their licenses.
