export interface BoxDimensions {
  width: number;
  height: number;
}

export function scalePreservingRatios(
  original: BoxDimensions,
  customized?: Partial<BoxDimensions>,
): BoxDimensions {
  if (customized?.width) {
    if (customized?.height) {
      return customized as BoxDimensions;
    }

    return {
      width: customized.width,
      height: (customized.width / original.width) * original.height,
    };
  }

  if (customized?.height) {
    return {
      width: (customized.height / original.height) * original.width,
      height: customized.height,
    };
  }

  return original;
}
