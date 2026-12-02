---
title: aha_perception
description: Head-camera point clouds, plane detection, open-vocabulary object and person recognition (SAM 3.1 + VLM), and speech (VAD, ASR, TTS).
order: 20
repo: https://github.com/trail-club/AhaRobot/tree/main/overlay_ws/src/aha_perception
---

<!-- S-W3: written so that another team can reuse it. Keep the same four sections on every package page. -->

## What it does

Perception for AhaRobot's head RGB-D camera (Intel RealSense D435i), the wrist cameras and the microphone.

| Function | Node / launch | Output |
|---|---|---|
| Point cloud | `pointcloud.launch.py` (depth_image_proc) | `/camera/depth/points` |
| Plane detection and placement candidates | `plane_detection_node.py` | Floor, table, shelf and wall planes tracked by ID; a service that returns places to put an object |
| Object recognition | `object_perception.py` (`objects.launch.py`) | 3D boxes, labels and track IDs on `/aha/perception/objects` |
| Person recognition | `person_perception.py` (`people.launch.py`) | 3D positions, track IDs and remembered names of people; a service that describes a person's appearance |
| Head control | `head_look_at.py`, control panel, `teleop_head.py` | Points the head at a target and keeps tracking it while the base moves |
| Speech | `audio.launch.py` | Speech recognition results, text-to-speech, doorbell detection |

**Object recognition** combines a segmentation model and a vision-language model:
1. SAM 3.1 proposes object masks from generic prompts (`item`, `food`, `can`, …).
2. A VLM (Qwen3.8) looks at the numbered candidates and their crops, and assigns a label from the object list or `none`.
3. The robot turns each mask and its depth into a 3D box in the `map` frame, removes implausible sizes and the robot's own gripper, merges duplicates and tracks the objects over time.

One image takes about 7 s on the DGX Spark (SAM 3.1 about 5 s, Qwen3.8 about 2 s; measured on 2026-11-15 with simulation images).

**Person recognition** uses SAM 3.1 to segment people and depth to place them on the floor. People who stand side by side in one mask are split by floor distance. The VLM matches people to remembered guests and describes their appearance (clothes, posture, gestures).

**Speech** runs voice activity detection (Silero VAD) and end-of-turn detection (Smart Turn) next to the microphone, and sends only the detected utterances to the ASR (English: Parakeet or Qwen3-ASR with hotwords) and the TTS (Kokoro). The models run on a GPU machine of your choice: `target:=dgx`, `trailpc` or `local`. No external cloud API is used.

For simulation, `sim_object_detector.py` and `sim_person_detector.py` publish the same topics from Gazebo ground truth, and `sim_depth_noise.py` adds D435i-like noise to the simulated depth.

**Status on the real hardware** (records in [docs/context](https://github.com/trail-club/AhaRobot/tree/main/docs/context), Japanese):

- *Camera*: the D435i is mounted on the robot's head with a 3D-printed bracket and streams to ROS; plane detection runs on its depth images (2026-10-04). The simulated depth noise presets are fitted to these images.
- *Objects*: earlier versions of the object recognition were compared on photos of real products (2026-10-11 to 10-18). The timing of the current pipeline above is measured on simulation images.
- *Speech*: the models run on the DGX Spark and on a laptop GPU. From the end of speech to the transcript took 0.37–0.40 s in English (2026-11-01). This was tested with synthetic speech and a laptop microphone, not yet with human voices, the robot's microphone or background noise.

## Requirements

Ubuntu 24.04, ROS 2 Jazzy, Gazebo Harmonic for simulation. We use the development container ([docs/docker.md](https://github.com/trail-club/AhaRobot/blob/main/docs/docker.md)).

- Real camera: Intel RealSense D435i with the RealSense ROS driver (Linux).
- Object and person recognition: a GPU machine reachable over SSH that runs SAM 3.1 and Qwen3.8 in Docker (we use an NVIDIA DGX Spark). The node builds and starts the container on the first launch.
- Speech: the separate `aha_audio` container (PyTorch, NeMo, Qwen3-ASR, Kokoro), an NVIDIA driver R570 or newer with nvidia-container-toolkit, and a microphone and speaker through PulseAudio / PipeWire. The model versions are pinned in `config/audio/models.yaml`.
- All recognition nodes can also start a local stand-in worker (`worker_command`) instead of the GPU machine, for testing without the models.

## How to use

Inside the development container, after `colcon build --symlink-install`:

```bash
# Simulation: head camera, point cloud, RViz and the control panel (+ plane detection)
ros2 launch aha_bringup sim.launch.py use_perception:=true planes:=true

# Real head camera with the RealSense driver and plane detection
ros2 launch aha_perception real_head_camera.launch.py camera:=true camera_source:=realsense planes:=true

# Object / person recognition with the models on the GPU machine
ros2 launch aha_perception objects.launch.py ssh_user:=<user>
ros2 launch aha_perception people.launch.py ssh_user:=<user>
```

Point the head at a point from any node:

```bash
ros2 topic pub --once /aha/perception/look_at geometry_msgs/msg/PointStamped \
  "{header: {frame_id: base_link}, point: {x: 1.0, y: 0.3, z: 0.5}}"
```

Speech (from the repository root on the host):

```bash
make audio-build && make audio-up && make audio-ws-build
make audio-run SSH_USER=<user> AUDIO_TARGET=dgx   # or trailpc / local
```

Parameters, topics and services are in the [package README](https://github.com/trail-club/AhaRobot/blob/main/overlay_ws/src/aha_perception/README.md), the [speech stack](https://github.com/trail-club/AhaRobot/blob/main/overlay_ws/src/aha_perception/docs/audio.md) (both Japanese) and [docs/interfaces.md](https://github.com/trail-club/AhaRobot/blob/main/docs/interfaces.md).

## License

Apache-2.0 (declared in `package.xml`). The D435i head bracket design in `hardware/head_cam_mount_d435i` is GPL-3.0 with a non-commercial restriction and is not installed with the package. The models (SAM 3.1, Qwen, Parakeet, Kokoro, …) have their own licenses.
