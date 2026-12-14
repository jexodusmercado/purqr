import type { GradientOptions, QrConfig } from '../types/qr-options';

type QRCodeStylingInstance = any; // dynamic import — no static type available

function toLibraryGradient(gradient: GradientOptions) {
  return {
    ...gradient,
    rotation: (gradient.rotation * Math.PI) / 180,
  };
}

export function buildLibraryOptions(state: QrConfig, size?: number): object {
  const resolvedSize = size ?? state.downloadSize;
  return {
    data: state.data,
    width: resolvedSize,
    height: resolvedSize,
    shape: state.shape,
    qrOptions: {
      errorCorrectionLevel: state.errorCorrectionLevel,
    },
    dotsOptions: {
      type: state.dotType,
      color: state.dotColor,
      ...(state.dotGradient ? { gradient: toLibraryGradient(state.dotGradient) } : {}),
    },
    cornersSquareOptions: {
      type: state.cornerSquareType,
      color: state.cornerSquareColor,
      ...(state.cornerSquareGradient ? { gradient: toLibraryGradient(state.cornerSquareGradient) } : {}),
    },
    cornersDotOptions: {
      type: state.cornerDotType,
      color: state.cornerDotColor,
      ...(state.cornerDotGradient ? { gradient: toLibraryGradient(state.cornerDotGradient) } : {}),
    },
    backgroundOptions: {
      color: state.backgroundColor,
      round: state.backgroundRound,
      ...(state.backgroundGradient ? { gradient: toLibraryGradient(state.backgroundGradient) } : {}),
    },
    ...(state.logo ? {
      image: state.logo,
      imageOptions: {
        imageSize: state.imageSize,
        margin: state.imageMargin,
        hideBackgroundDots: state.hideBackgroundDots,
      },
    } : {}),
  };
}

export async function createQrInstance(
  container: HTMLElement,
  options: object
): Promise<QRCodeStylingInstance> {
  const QRCodeStyling = (await import('qr-code-styling')).default;
  const instance = new QRCodeStyling(options);
  instance.append(container);
  return instance;
}
