import { memo, useState } from '../../../lib/teact/teact';

import type { AppRelease, AppUpdates } from '../../../util/appUpdates';

import { CURRENT_APP_UPDATES, fetchLatestAppUpdates, getNewerReleases } from '../../../util/appUpdates';

import useHistoryBack from '../../../hooks/useHistoryBack';
import useLang from '../../../hooks/useLang';
import useLastCallback from '../../../hooks/useLastCallback';

import Island, { IslandDescription, IslandTitle } from '../../gili/layout/Island';
import Row, { RowDividerInset, RowIcon } from '../../gili/layout/Row';
import Button from '../../ui/Button';

import styles from './SettingsAppUpdates.module.scss';

type OwnProps = {
  isActive?: boolean;
  onReset: () => void;
};

type CheckStatus = 'checking' | 'upToDate' | 'available' | 'failed';

const STATUS_KEYS = {
  checking: 'TtUpdatesChecking',
  upToDate: 'TtUpdatesUpToDate',
  available: 'TtUpdatesAvailable',
  failed: 'TtUpdatesFailed',
} as const;

const SettingsAppUpdates = ({ isActive, onReset }: OwnProps) => {
  const lang = useLang();

  const [status, setStatus] = useState<CheckStatus | undefined>();
  const [latest, setLatest] = useState<AppUpdates | undefined>();

  useHistoryBack({
    isActive,
    onBack: onReset,
  });

  const handleCheck = useLastCallback(async () => {
    setStatus('checking');
    const result = await fetchLatestAppUpdates();
    setLatest(result);
    if (!result) {
      setStatus('failed');
    } else {
      setStatus(result.version > CURRENT_APP_UPDATES.version ? 'available' : 'upToDate');
    }
  });

  const handleUpdate = useLastCallback(() => {
    window.location.reload();
  });

  function renderRelease(release: AppRelease) {
    return (
      <Island key={release.version}>
        <Row
          title={lang('TtUpdatesRelease', { version: release.version, title: release.title })}
          subtitle={release.date}
          dividerInset={RowDividerInset.WideRegular}
          isStatic
        />
        <ul className={styles.features}>
          {release.features.map((feature) => (
            <li key={feature} className={styles.feature}>{feature}</li>
          ))}
        </ul>
      </Island>
    );
  }

  const newerReleases = status === 'available' && latest ? getNewerReleases(latest) : undefined;

  return (
    <div className="settings-content custom-scroll">
      <Island>
        <Row
          before={<RowIcon name="info-filled" color="blue" />}
          title={lang('TtUpdatesCurrent')}
          after={<span className={styles.version}>{CURRENT_APP_UPDATES.version}</span>}
          dividerInset={RowDividerInset.IconRegular}
          isStatic
        />
        <Row
          before={<RowIcon name="reload" color="green" />}
          title={lang('TtUpdatesCheck')}
          subtitle={status ? lang(STATUS_KEYS[status]) : undefined}
          dividerInset={RowDividerInset.IconRegular}
          disabled={status === 'checking'}
          onClick={handleCheck}
        />
      </Island>

      {newerReleases && (
        <>
          <IslandTitle>{lang('TtUpdatesNew', { version: latest!.version })}</IslandTitle>
          {newerReleases.map(renderRelease)}
          <div className={styles.updateButton}>
            <Button onClick={handleUpdate}>{lang('TtUpdatesInstall')}</Button>
          </div>
        </>
      )}

      <IslandTitle>{lang('TtUpdatesHistory')}</IslandTitle>
      {CURRENT_APP_UPDATES.releases.map(renderRelease)}
      <IslandDescription>{lang('TtUpdatesAbout')}</IslandDescription>
    </div>
  );
};

export default memo(SettingsAppUpdates);
