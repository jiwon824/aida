/**
 * MNIST personal weights contract.
 *
 * <p>The backend stores {@code weightsJson} as a single JSON string payload in
 * {@code mnist_personal_weights.weights_json} without splitting weights/biases into
 * separate columns or metadata fields.
 *
 * <p>For MVP, the default cross-layer contract is:
 *
 * <ul>
 *   <li>the frontend sends a non-blank JSON payload string
 *   <li>the backend persists the original string as-is
 *   <li>the backend does not parse or reconstruct the inner payload structure at save time
 * </ul>
 *
 * <p>If the frontend chooses to serialize only the last layer into the payload, that remains a
 * frontend payload-generation concern. The backend still treats the full {@code weightsJson}
 * string as the persistence unit.
 */
package com.ssafy.aida.domain.mnist;
