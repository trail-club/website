---
title: Toyota HSR と AhaRobot
description: RoboCup@Home 2027 OPL の資格審査に登録したロボットは Toyota HSR です。AhaRobot は別の研究用ロボットです。
---

## Toyota HSR（2027年資格審査）

RoboCup@Home 2027 OPL の資格審査に登録したロボットは、トヨタの Human Support Robot（HSR）1台です。[資格審査動画](/ja/#qualification-video)では、RoboCup Japan Open 2026 での HSR の動作を紹介しています。

競技システムでは、音声認識、移動、物体認識、人の探索、物をつかむ・置く動作のための共通スキルを使っています。
仕組みは[研究](/ja/research/)のページで紹介しています。

| 部位 | 仕様 |
| --- | --- |
| ロボット | Toyota HSR |
| 外部の計算機 | Lenovo Legion Pro 7 ノート PC（第14世代 Intel Core i9、NVIDIA GeForce RTX 4090 Laptop GPU）。HSR の背面に載せている |
| クラウド | OpenAI API（計画に gpt-5.4-mini、VLM による確認に gpt-5.4）。ノート PC からインターネット経由で使う |

ソフトウェア（* は自分たちで作ったもの）:

- 基盤: ROS 1 Noetic、タスクのプログラムとスキルのライブラリ*
- 音声: Silero VAD、Whisper、指示の確認*、eSpeak（音声合成）
- 計画と VLM: OpenAI API の gpt-5.4-mini（計画）と gpt-5.4（VLM）、スキルを組み合わせる計画器*
- 認識: SAM 3 のセグメンテーションサービス*、YOLO（顔の検出）、Keypoint R-CNN（体の姿勢）、ジェスチャと指さしの認識*、VLM による確認*、realtime_urdf_filter（深度画像からロボット自身を除く）
- マニピュレーション: VLM で確かめる把持*、置く動作*
- ナビゲーション: emcl2、HSR のナビゲーション

## AhaRobot（研究用ロボット）

AhaRobot は、開発者がハードウェア設計をオープンソースとして公開している低コストの双腕移動マニピュレータです（[プロジェクトのページ](https://aha-robot.github.io/)、[設計ファイル](https://github.com/hilookas/Astra_Hardwares)、[論文](https://arxiv.org/abs/2503.10070)）。私たちはこの設計をもとに、家庭内サービスの研究用に自分たちの AhaRobot を組み立てています。2027年の資格審査には登録していません。

### ハードウェア

| 部位 | 仕様 |
| --- | --- |
| 台車 | 差動二輪 |
| 胴体 | 昇降機構 |
| 腕 | グリッパ付きの双腕 |
| 頭部 | パン・チルト。Intel RealSense D435i（RGB-D カメラ）を搭載 |
| アクチュエータ | Feetech STS3215 シリアルバスサーボ。ESP32 のサーボドライバで駆動 |
| 計算機 | NVIDIA DGX Spark（視覚言語モデル、セグメンテーション、音声認識）と NVIDIA RTX 5090 搭載のノート PC |

### ソフトウェア

Ubuntu 24.04 と ROS 2 Jazzy で動き、Gazebo Harmonic で開発・検証しています。

### できること

- ナビゲーション: 地図作成、自己位置推定、経路計画（slam_toolbox、AMCL、Nav2）
- マニピュレーション: 腕の動作計画（MoveIt 2）
- 認識: 物体のセグメンテーションと認識、人の検出、物を置ける面の検出
- 人との対話: 音声認識と音声合成
- タスク実行: タスクをサブゴールに分け、チェックポイントと巻き戻しを持たせて実行。Web GUI で監視
