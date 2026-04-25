"""
make_test_data.py
=================
Purpose:
    MNIST 테스트셋(10,000장)에서 클래스당 100장 = 총 1,000장을 균등 추출해
    브라우저에서 로드 가능한 JSON 파일로 저장한다.
    재학습 전후 모델 정확도 비교(공통 평가셋)에 사용한다.

    xs는 uint8 정수(0~255)로 저장해 파일 크기를 최소화한다.
    브라우저에서 로드 후 255로 나눠 0~1로 정규화한다.

Output:
    ui/public/models/mnist-model/test_data.json
    { "xs": [[784 ints 0~255], ...],  // 1000 x 784
      "ys": [int, ...] }              // 정답 라벨 1000개

Run:
    cd ai
    source venv/Scripts/activate
    python mnist/model/make_test_data.py
"""

import json
import os
import numpy as np
from tensorflow import keras

SAMPLES_PER_CLASS = 100
OUTPUT_PATH = "ui/public/models/mnist-model/test_data.json"

# MNIST 테스트셋 로드 (학습셋은 건드리지 않음)
(_, _), (x_test, y_test) = keras.datasets.mnist.load_data()

# 클래스당 100장 균등 추출 (seed=42 고정으로 재현 가능)
indices = []
for digit in range(10):
    class_indices = np.where(y_test == digit)[0][:SAMPLES_PER_CLASS]
    indices.extend(class_indices)

indices = np.array(indices)
np.random.default_rng(42).shuffle(indices)

xs = x_test[indices]   # (1000, 28, 28) uint8 0~255
ys = y_test[indices]   # (1000,)

# (1000, 28, 28) → (1000, 784) flatten, uint8 그대로 저장
xs_flat = xs.reshape(1000, 784).tolist()
ys_list = ys.tolist()

os.makedirs(os.path.dirname(OUTPUT_PATH), exist_ok=True)

with open(OUTPUT_PATH, "w") as f:
    json.dump({"xs": xs_flat, "ys": ys_list}, f)

size_mb = os.path.getsize(OUTPUT_PATH) / 1024 / 1024
print(f"saved: {OUTPUT_PATH}  ({len(ys_list)} samples, {size_mb:.1f} MB)")
