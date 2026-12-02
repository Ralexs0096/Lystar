import { Dimensions } from 'react-native';

export const { width: SCREEN_WIDTH } = Dimensions.get('window');

/** Gap between carousel cards. */
export const CARD_MARGIN = 12;

/** Width of a single carousel card (86% of the viewport). */
export const CARD_WIDTH = SCREEN_WIDTH * 0.86;

/** Distance between two consecutive carousel snap points. */
export const CAROUSEL_STRIDE = CARD_WIDTH + CARD_MARGIN;
