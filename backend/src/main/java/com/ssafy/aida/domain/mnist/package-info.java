/**
 * MNIST personal weights contract.
 *
 * <p>The backend stores {@code weightsData} as a single string payload in
 * {@code mnist_personal_weights.weights_data} without splitting weights/biases into
 * separate columns.
 *
 * <p>For MVP, the default cross-layer contract is:
 *
 * <ul>
 *   <li>the frontend sends a non-blank Base64-encoded payload string
 *   <li>the backend persists the original string as-is
 *   <li>the backend does not parse or reconstruct the inner payload structure at save time
 * </ul>
 *
 * <p>If the frontend chooses to serialize only the last layer into the payload, that remains a
 * frontend payload-generation concern. The backend still treats the full {@code weightsData}
 * string as the persistence unit.
 */
package com.ssafy.aida.domain.mnist;
