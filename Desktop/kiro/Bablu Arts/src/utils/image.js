/**
 * @file image.js
 * @description Image encoding utility for Bablu Shop.
 *
 * Requirements: 8.7, 10.1
 */

import { MAX_IMAGE_BYTES } from "../data/categories.js";

/**
 * Encode a browser File object to a base64 data URI string.
 *
 * Validates:
 *  - `file.type` must start with `"image/"` (MIME type check)
 *  - `file.size` must be <= {@link MAX_IMAGE_BYTES} (2 MB)
 *
 * @param {File} file - The image file to encode.
 * @returns {Promise<string>} Resolves to a data URI: `"data:image/<subtype>;base64,<data>"`.
 * @throws {Error} If `file` is not a valid File object.
 * @throws {Error} If `file.type` does not start with `"image/"`.
 * @throws {Error} If `file.size` exceeds {@link MAX_IMAGE_BYTES}.
 */
export function encodeImageToBase64(file) {
  return new Promise((resolve, reject) => {
    if (!file || !(file instanceof File)) {
      return reject(new Error("Invalid file: expected a File object."));
    }

    if (!file.type.startsWith("image/")) {
      return reject(
        new Error(
          `Unsupported file type "${file.type}". Only image files are allowed.`
        )
      );
    }

    if (file.size > MAX_IMAGE_BYTES) {
      const limitMB = (MAX_IMAGE_BYTES / (1024 * 1024)).toFixed(0);
      return reject(
        new Error(
          `File size (${(file.size / (1024 * 1024)).toFixed(2)} MB) exceeds the ${limitMB} MB limit.`
        )
      );
    }

    const reader = new FileReader();

    reader.onload = (event) => {
      resolve(event.target.result);
    };

    reader.onerror = () => {
      reject(new Error("Failed to read the image file."));
    };

    reader.readAsDataURL(file);
  });
}
