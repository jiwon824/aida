"""
train_mnist.py
==============
Purpose:
    MNIST 손글씨 숫자 데이터셋으로 의도적으로 약한 CNN 모델을 학습한다.
    전체 60,000장 중 1,000장(클래스당 100장)만 사용해 정확도를 낮게 유지함으로써
    사용자가 직접 그린 데이터로 재학습 시 성능 향상 효과를 극대화한다.

Process:
    1. MNIST 데이터 로드 및 전처리
    2. 클래스당 100장씩 총 1,000장 선택
    3. CNN 모델 정의 (Conv2D x2 -> Dense)
    4. 1,000장으로 학습
    5. saved_models/mnist_model.h5 저장
    6. TF.js 형식으로 변환 -> ai/ui/public/models/mnist-model/

Run:
    cd ai
    source venv/Scripts/activate
    cd mnist/model
    python train_mnist.py
"""

import os
import sys
import subprocess
import numpy as np
from tensorflow import keras
from tensorflow.keras import layers

# ── 하이퍼파라미터 ──────────────────────────────────────────────────────
EPOCHS = 10                # 낮게 설정해 의도적으로 약한 모델 생성
BATCH_SIZE = 128
LEARNING_RATE = 0.001
SAMPLES_PER_CLASS = 50     # 클래스(0~9)당 50장, 총 500장 (사용자 재학습 효과 극대화)

# ── 데이터 로드 ─────────────────────────────────────────────────────────
# MNIST: 28x28 흑백 손글씨 숫자 이미지
(x_train, y_train), (x_test, y_test) = keras.datasets.mnist.load_data()

# (N, 28, 28) -> (N, 28, 28, 1): CNN은 채널 차원 필요
x_train = x_train.reshape(-1, 28, 28, 1).astype("float32") / 255.0
x_test  = x_test.reshape(-1, 28, 28, 1).astype("float32")  / 255.0

# ── 1,000장 선택 ────────────────────────────────────────────────────────
# 클래스별 100장씩 추출 후 섞기 (seed=42 고정으로 재현 가능)
indices = []
for digit in range(10):
    indices.extend(np.where(y_train == digit)[0][:SAMPLES_PER_CLASS])
indices = np.array(indices)
np.random.default_rng(42).shuffle(indices)
x_train = x_train[indices]
y_train = y_train[indices]

# 원-핫 인코딩: 3 -> [0,0,0,1,0,0,0,0,0,0]
y_train = keras.utils.to_categorical(y_train, 10)
y_test  = keras.utils.to_categorical(y_test,  10)

print(f"train: {x_train.shape}, test: {x_test.shape}")

# ── 모델 정의 ───────────────────────────────────────────────────────────
# Conv 레이어: 특징 추출 (동결 대상)
# Dense 레이어: 분류 (사용자 재학습 대상)
model = keras.Sequential([
    keras.Input(shape=(28, 28, 1)),

    # 합성곱 블록 1: 선, 모서리 등 단순 특징 추출
    layers.Conv2D(32, (3, 3), activation="relu", padding="same"),
    layers.MaxPooling2D((2, 2)),

    # 합성곱 블록 2: 더 복잡한 패턴 추출
    layers.Conv2D(64, (3, 3), activation="relu", padding="same"),
    layers.MaxPooling2D((2, 2)),

    # 1D 벡터로 변환
    layers.Flatten(),

    # 과적합 방지
    layers.Dropout(0.5),

    # 분류기 Head (사용자 재학습 대상)
    layers.Dense(128, activation="relu"),
    layers.Dense(10, activation="softmax"),
], name="mnist_cnn")

model.summary()

# ── 컴파일 ──────────────────────────────────────────────────────────────
model.compile(
    optimizer=keras.optimizers.Adam(LEARNING_RATE),
    loss="categorical_crossentropy",  # 다중 분류 손실함수
    metrics=["accuracy"],
)

# ── 학습 ────────────────────────────────────────────────────────────────
model.fit(
    x_train, y_train,
    batch_size=BATCH_SIZE,
    epochs=EPOCHS,
    validation_split=0.1,  # 훈련 데이터의 10%를 검증에 사용
    verbose=1,
)

# ── 평가 ────────────────────────────────────────────────────────────────
loss, acc = model.evaluate(x_test, y_test, verbose=0)
print(f"test accuracy: {acc * 100:.2f}%")

# ── h5 저장 ─────────────────────────────────────────────────────────────
# 변환용 중간 파일
os.makedirs("saved_models", exist_ok=True)
model.save("saved_models/mnist_model.h5")
print("saved: saved_models/mnist_model.h5")

# ── TF.js 변환 ──────────────────────────────────────────────────────────
# Python API 시도 → 실패 시 CLI 폴백
h5_path = "saved_models/mnist_model.h5"
tfjs_path = "ui/public/models/mnist-model"
os.makedirs(tfjs_path, exist_ok=True)

try:
    import tensorflowjs as tfjs
    tfjs.converters.save_keras_model(model, tfjs_path)
    print(f"tfjs saved: {tfjs_path}")
except Exception as e:
    print(f"Python API 실패({e}), CLI로 변환 시도...")
    cli = os.path.join(os.path.dirname(sys.executable), "tensorflowjs_converter")
    result = subprocess.run(
        [cli, "--input_format=keras", h5_path, tfjs_path],
        capture_output=True, text=True
    )
    if result.returncode == 0:
        print(f"tfjs saved: {tfjs_path}")
    else:
        print("변환 실패. 수동 실행:")
        print(f"  tensorflowjs_converter --input_format=keras {h5_path} {tfjs_path}")
        print(result.stderr)