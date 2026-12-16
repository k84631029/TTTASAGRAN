import type { GlobalState } from '../types';

export function selectSharedState<T extends GlobalState>(
  global: T,
) {
  return global.sharedState;
}

export function selectSharedSettings<T extends GlobalState>(
  global: T,
) {
  return selectSharedState(global).settings;
}

export function selectMessageTextSize<T extends GlobalState>(global: T) {
  return selectSharedSettings(global).messageTextSize;
}

export function selectAnimationLevel<T extends GlobalState>(
  global: T,
) {
  return selectSharedSettings(global).animationLevel;
}

export function selectIsGhostChat<T extends GlobalState>(global: T, chatId: string) {
  const { ghostChatIds, ghostUntil } = selectSharedSettings(global);
  return Boolean(ghostChatIds?.includes(chatId) || (ghostUntil && ghostUntil > Date.now()));
}

export function selectStoreProducts<T extends GlobalState>(global: T) {
  return selectSharedSettings(global).storeProducts;
}

export function selectStoreUcPrices<T extends GlobalState>(global: T) {
  return selectSharedSettings(global).storeUcPrices;
}

export function selectPostTemplates<T extends GlobalState>(global: T) {
  return selectSharedSettings(global).postTemplates;
}
