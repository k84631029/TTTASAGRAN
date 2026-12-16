import type { ChangeEvent } from 'react';
import { memo, useState } from '../../../lib/teact/teact';
import { getActions, getGlobal, withGlobal } from '../../../global';

import type { SharedSettings } from '../../../global/types';
import type { IconName } from '../../../types/icons';
import type { RegularLangKey } from '../../../types/language';
import type { IconBackdropColor } from '../../gili/primitives/IconBackdrop';

import { selectPeer } from '../../../global/selectors';
import { selectSharedSettings } from '../../../global/selectors/sharedState';
import { formatDateTime } from '../../../util/localization/dateFormat';

import useHistoryBack from '../../../hooks/useHistoryBack';
import useLang from '../../../hooks/useLang';

import Island, { IslandDescription, IslandTitle } from '../../gili/layout/Island';
import Row, { RowDividerInset, RowIcon } from '../../gili/layout/Row';
import Switch from '../../gili/primitives/Switch';
import Button from '../../ui/Button';
import InputText from '../../ui/InputText';
import SettingsStoreTools from './SettingsStoreTools';

import styles from './SettingsCustomFeatures.module.scss';

type OwnProps = {
  isActive?: boolean;
  onReset: () => void;
};

type FeatureKey = 'shouldShowMessageSeconds' | 'shouldConfirmRecordingSend' | 'shouldShowPeerIds'
  | 'shouldHideStories' | 'shouldHideGiftButton' | 'shouldKeepDeletedMessages' | 'shouldKeepEditHistory'
  | 'shouldNotifyDeletedMessages' | 'shouldNotifyEditedMessages' | 'shouldConfirmMessageSend'
  | 'shouldConfirmStickerSend' | 'shouldHighlightMentions' | 'shouldHighlightAdmins' | 'shouldHighlightMentionChats'
  | 'shouldShowForwardShortcuts' | 'shouldUndoSend' | 'shouldShowChatStats' | 'shouldShowAdminList'
  | 'shouldAlertNewLogin' | 'shouldWarnImpersonators';

type StateProps = Pick<SharedSettings, FeatureKey | 'ghostChatIds' | 'ghostUntil'>;

type FeatureRow = {
  key: FeatureKey;
  icon: IconName;
  color: IconBackdropColor;
  titleKey: RegularLangKey;
  subtitleKey?: RegularLangKey;
};

const GHOST_DURATION_MS = 60 * 60 * 1000;

const MESSAGE_FEATURES: FeatureRow[] = [
  {
    key: 'shouldShowMessageSeconds', icon: 'clock-filled', color: 'blue', titleKey: 'TtShowMessageSeconds',
  },
  {
    key: 'shouldConfirmRecordingSend', icon: 'microphone', color: 'red', titleKey: 'TtConfirmRecordingSend',
  },
  {
    key: 'shouldConfirmMessageSend', icon: 'send', color: 'blue', titleKey: 'TtConfirmMessageSend',
  },
  {
    key: 'shouldConfirmStickerSend', icon: 'smile', color: 'pink', titleKey: 'TtConfirmStickerSend',
  },
  {
    key: 'shouldHighlightMentions', icon: 'mention', color: 'blue', titleKey: 'TtHighlightMentions',
  },
  {
    key: 'shouldHighlightAdmins', icon: 'admin', color: 'orange', titleKey: 'TtHighlightAdmins',
  },
  {
    key: 'shouldShowForwardShortcuts',
    icon: 'forward',
    color: 'green',
    titleKey: 'TtForwardShortcuts',
    subtitleKey: 'TtForwardShortcutsDesc',
  },
  {
    key: 'shouldUndoSend',
    icon: 'reload',
    color: 'purple',
    titleKey: 'TtUndoSendFeature',
    subtitleKey: 'TtUndoSendFeatureDesc',
  },
];

const INTERFACE_FEATURES: FeatureRow[] = [
  {
    key: 'shouldShowPeerIds',
    icon: 'hashtag',
    color: 'gray',
    titleKey: 'TtShowPeerIds',
    subtitleKey: 'TtShowPeerIdsDesc',
  },
  {
    key: 'shouldHideStories', icon: 'story-expired', color: 'purple', titleKey: 'TtHideStories',
  },
  {
    key: 'shouldHideGiftButton', icon: 'gift-filled', color: 'pink', titleKey: 'TtHideGiftButton',
  },
  {
    key: 'shouldHighlightMentionChats', icon: 'mention', color: 'purple', titleKey: 'TtHighlightMentionChats',
  },
  {
    key: 'shouldShowChatStats',
    icon: 'calendar',
    color: 'blue',
    titleKey: 'TtChatStatsFeature',
    subtitleKey: 'TtChatStatsFeatureDesc',
  },
  {
    key: 'shouldShowAdminList',
    icon: 'admin',
    color: 'orange',
    titleKey: 'TtAdminListFeature',
    subtitleKey: 'TtAdminListFeatureDesc',
  },
];

const SECURITY_FEATURES: FeatureRow[] = [
  {
    key: 'shouldAlertNewLogin', icon: 'warning', color: 'red', titleKey: 'TtNewLoginFeature',
  },
  {
    key: 'shouldWarnImpersonators',
    icon: 'warning',
    color: 'orange',
    titleKey: 'TtImpersonationFeature',
    subtitleKey: 'TtImpersonationFeatureDesc',
  },
];

const CHANGED_MESSAGE_FEATURES: FeatureRow[] = [
  {
    key: 'shouldKeepDeletedMessages',
    icon: 'delete',
    color: 'red',
    titleKey: 'TtKeepDeletedMessages',
    subtitleKey: 'TtKeepDeletedMessagesDesc',
  },
  {
    key: 'shouldKeepEditHistory',
    icon: 'edit',
    color: 'orange',
    titleKey: 'TtKeepEditHistory',
    subtitleKey: 'TtKeepEditHistoryDesc',
  },
  {
    key: 'shouldNotifyDeletedMessages',
    icon: 'notifications-filled',
    color: 'red',
    titleKey: 'TtNotifyDeletedMessages',
  },
  {
    key: 'shouldNotifyEditedMessages',
    icon: 'notifications-filled',
    color: 'orange',
    titleKey: 'TtNotifyEditedMessages',
  },
];

const SettingsCustomFeatures = ({
  isActive,
  ghostChatIds,
  ghostUntil,
  onReset,
  ...settings
}: OwnProps & StateProps) => {
  const { setSharedSettingOption, openChat, showNotification } = getActions();

  const lang = useLang();

  const [peerIdToOpen, setPeerIdToOpen] = useState('');

  useHistoryBack({
    isActive,
    onBack: onReset,
  });

  const isTimedGhostActive = Boolean(ghostUntil && ghostUntil > Date.now());
  const ghostChatCount = ghostChatIds?.length || 0;

  function toggleFeature(key: FeatureKey, isChecked: boolean) {
    const update: Partial<StateProps> = {};
    update[key] = !isChecked;
    setSharedSettingOption(update);
  }

  function toggleTimedGhost() {
    setSharedSettingOption({ ghostUntil: isTimedGhostActive ? undefined : Date.now() + GHOST_DURATION_MS });
  }

  function openPeerById() {
    const id = peerIdToOpen.trim();
    if (!id) return;

    if (!selectPeer(getGlobal(), id)) {
      showNotification({ message: { key: 'TtOpenByIdNotFound' } });
      return;
    }

    openChat({ id });
    setPeerIdToOpen('');
  }

  function clearGhostChats() {
    setSharedSettingOption({ ghostChatIds: [] });
  }

  function renderFeature({
    key, icon, color, titleKey, subtitleKey,
  }: FeatureRow) {
    const isChecked = Boolean(settings[key]);

    return (
      <Row
        key={key}
        before={<RowIcon name={icon} color={color} />}
        title={lang(titleKey)}
        subtitle={subtitleKey ? lang(subtitleKey) : undefined}
        after={<Switch id={key} checked={isChecked} />}
        dividerInset={RowDividerInset.IconRegular}
        onClick={() => toggleFeature(key, isChecked)}
      />
    );
  }

  return (
    <div className="settings-content custom-scroll">
      <IslandTitle>{lang('TtFeaturesMessages')}</IslandTitle>
      <Island>
        {MESSAGE_FEATURES.map(renderFeature)}
      </Island>
      <IslandTitle>{lang('TtFeaturesInterface')}</IslandTitle>
      <Island>
        {INTERFACE_FEATURES.map(renderFeature)}
      </Island>

      <IslandTitle>{lang('TtFeaturesSecurity')}</IslandTitle>
      <Island>
        {SECURITY_FEATURES.map(renderFeature)}
      </Island>

      <IslandTitle>{lang('TtOpenById')}</IslandTitle>
      <Island>
        <div className={styles.form}>
          <InputText
            value={peerIdToOpen}
            label={lang('TtPeerId')}
            inputMode="numeric"
            onChange={(e: ChangeEvent<HTMLInputElement>) => setPeerIdToOpen(e.target.value)}
          />
          <div className={styles.buttons}>
            <Button size="smaller" disabled={!peerIdToOpen.trim()} onClick={openPeerById}>
              {lang('TtOpenByIdButton')}
            </Button>
          </div>
        </div>
      </Island>
      <IslandDescription>{lang('TtOpenByIdAbout')}</IslandDescription>

      <IslandTitle>{lang('TtFeaturesGhost')}</IslandTitle>
      <Island>
        <Row
          before={<RowIcon name="eye-crossed" color="gray" />}
          title={lang('TtGhostTimed')}
          subtitle={isTimedGhostActive
            ? lang('TtGhostTimedUntil', { time: formatDateTime(lang, new Date(ghostUntil!), { time: 'short' }) })
            : lang('TtGhostTimedDesc')}
          after={<Switch id="ghostUntil" checked={isTimedGhostActive} />}
          dividerInset={RowDividerInset.IconRegular}
          onClick={toggleTimedGhost}
        />
        <Row
          before={<RowIcon name="eye-crossed" color="purple" />}
          title={lang('TtGhostChats', { count: ghostChatCount })}
          subtitle={lang('TtGhostChatsDesc')}
          after={ghostChatCount ? lang('TtGhostChatsClear') : undefined}
          dividerInset={RowDividerInset.IconRegular}
          isStatic={!ghostChatCount}
          onClick={ghostChatCount ? clearGhostChats : undefined}
        />
      </Island>
      <IslandDescription>{lang('TtGhostAbout')}</IslandDescription>

      <IslandTitle>{lang('TtFeaturesChangedMessages')}</IslandTitle>
      <Island>
        {CHANGED_MESSAGE_FEATURES.map(renderFeature)}
      </Island>
      <IslandDescription>{lang('TtChangedMessagesAbout')}</IslandDescription>

      <SettingsStoreTools />

      <IslandDescription>{lang('TtFeaturesAbout')}</IslandDescription>
    </div>
  );
};

export default memo(withGlobal<OwnProps>(
  (global): Complete<StateProps> => {
    const {
      shouldShowMessageSeconds,
      shouldConfirmRecordingSend,
      shouldShowPeerIds,
      shouldHideStories,
      shouldHideGiftButton,
      shouldKeepDeletedMessages,
      shouldKeepEditHistory,
      shouldNotifyDeletedMessages,
      shouldNotifyEditedMessages,
      shouldConfirmMessageSend,
      shouldConfirmStickerSend,
      shouldHighlightMentions,
      shouldHighlightAdmins,
      shouldHighlightMentionChats,
      shouldShowForwardShortcuts,
      shouldUndoSend,
      shouldShowChatStats,
      shouldShowAdminList,
      shouldAlertNewLogin,
      shouldWarnImpersonators,
      ghostChatIds,
      ghostUntil,
    } = selectSharedSettings(global);

    return {
      shouldShowMessageSeconds,
      shouldConfirmRecordingSend,
      shouldShowPeerIds,
      shouldHideStories,
      shouldHideGiftButton,
      shouldKeepDeletedMessages,
      shouldKeepEditHistory,
      shouldNotifyDeletedMessages,
      shouldNotifyEditedMessages,
      shouldConfirmMessageSend,
      shouldConfirmStickerSend,
      shouldHighlightMentions,
      shouldHighlightAdmins,
      shouldHighlightMentionChats,
      shouldShowForwardShortcuts,
      shouldUndoSend,
      shouldShowChatStats,
      shouldShowAdminList,
      shouldAlertNewLogin,
      shouldWarnImpersonators,
      ghostChatIds,
      ghostUntil,
    };
  },
)(SettingsCustomFeatures));
