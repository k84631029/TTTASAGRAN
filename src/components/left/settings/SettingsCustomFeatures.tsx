import { memo } from '../../../lib/teact/teact';
import { getActions, withGlobal } from '../../../global';

import type { SharedSettings } from '../../../global/types';
import type { IconName } from '../../../types/icons';
import type { RegularLangKey } from '../../../types/language';
import type { IconBackdropColor } from '../../gili/primitives/IconBackdrop';

import { selectSharedSettings } from '../../../global/selectors/sharedState';

import useHistoryBack from '../../../hooks/useHistoryBack';
import useLang from '../../../hooks/useLang';

import Island, { IslandDescription, IslandTitle } from '../../gili/layout/Island';
import Row, { RowDividerInset, RowIcon } from '../../gili/layout/Row';
import Switch from '../../gili/primitives/Switch';

type OwnProps = {
  isActive?: boolean;
  onReset: () => void;
};

type StateProps = Pick<SharedSettings,
  'shouldShowMessageSeconds' | 'shouldConfirmRecordingSend' | 'shouldShowPeerIds' | 'shouldHideStories'
  | 'shouldHideGiftButton'
>;

type FeatureKey = keyof StateProps;

type FeatureRow = {
  key: FeatureKey;
  icon: IconName;
  color: IconBackdropColor;
  titleKey: RegularLangKey;
  subtitleKey?: RegularLangKey;
};

const MESSAGE_FEATURES: FeatureRow[] = [
  {
    key: 'shouldShowMessageSeconds', icon: 'clock-filled', color: 'blue', titleKey: 'TtShowMessageSeconds',
  },
  {
    key: 'shouldConfirmRecordingSend', icon: 'microphone', color: 'red', titleKey: 'TtConfirmRecordingSend',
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
];

const SettingsCustomFeatures = ({
  isActive,
  onReset,
  ...settings
}: OwnProps & StateProps) => {
  const { setSharedSettingOption } = getActions();

  const lang = useLang();

  useHistoryBack({
    isActive,
    onBack: onReset,
  });

  function toggleFeature(key: FeatureKey, isChecked: boolean) {
    const update: StateProps = {};
    update[key] = !isChecked;
    setSharedSettingOption(update);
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
    } = selectSharedSettings(global);

    return {
      shouldShowMessageSeconds,
      shouldConfirmRecordingSend,
      shouldShowPeerIds,
      shouldHideStories,
      shouldHideGiftButton,
    };
  },
)(SettingsCustomFeatures));
