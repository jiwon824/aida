"""
make_train_data_2k.py
=====================
Purpose:
    MNIST 학습셋(60,000장)에서 클래스당 200장 = 총 2,000장을 균등 추출해
    브라우저에서 로드 가능한 JSON 파일로 저장한다.
    튜토리얼 학습 시 사용자 데이터(예: 30장 × 51 증강)와 합쳐 일반화 정확도를
    안정적으로 끌어올리는 용도.

    xs는 uint8 정수(0~255)로 저장해 파일 크기를 최소화한다.
    브라우저에서 로드 후 255로 나눠 0~1로 정규화한다.

Output:
    frontend/public/models/mnist-model/train_data_2k.json
    { "xs": [[784 ints 0~255], ...],  // 2000 x 784
      "ys": [int, ...] }              // 정답 라벨 2000개

Run:
    cd ai
    source venv/Scripts/activate
    python mnist/model/make_train_data_2k.py
"""

import json
import os
import numpy as np
from tensorflow import keras

SAMPLES_PER_CLASS = 200
OUTPUT_PATH = "../frontend/public/models/mnist-model/train_data_2k.json"

# MNIST 학습셋 로드 (테스트셋은 건드리지 않음 — 평가 누설 방지)
(x_train, y_train), (_, _) = keras.datasets.mnist.load_data()

# 클래스당 200장 균등 추출 (seed=42 고정으로 재현 가능)
rng = np.random.default_rng(42)
indices = []
for digit in range(10):
    class_indices = np.where(y_train == digit)[0]
    chosen = rng.choice(class_indices, SAMPLES_PER_CLASS, replace=False)
    indices.extend(chosen.tolist())

indices = np.array(indices)
rng.shuffle(indices)  # 숫자 순서대로 들어가지 않게 셔플

xs = x_train[indices]  # (2000, 28, 28) uint8 0~255
ys = y_train[indices]  # (2000,)

# (2000, 28, 28) → (2000, 784) flatten, uint8 그대로 저장
xs_flat = xs.reshape(len(indices), 784).tolist()
ys_list = ys.tolist()

os.makedirs(os.path.dirname(OUTPUT_PATH), exist_ok=True)

with open(OUTPUT_PATH, "w") as f:
    json.dump({"xs": xs_flat, "ys": ys_list}, f)

size_mb = os.path.getsize(OUTPUT_PATH) / 1024 / 1024
print(f"saved: {OUTPUT_PATH}  ({len(ys_list)} samples, {size_mb:.1f} MB)")
