import { memo } from '../../../lib/teact/teact';

import type { ApiMessageTextVersion } from '../../../api/types';

import { formatDateTime, secondsToDate } from '../../../util/localization/dateFormat';
import renderText from '../../common/helpers/renderText';

import useLang from '../../../hooks/useLang';

import styles from './MessageEditHistory.module.scss';

type OwnProps = {
  versions: ApiMessageTextVersion[];
};

const MessageEditHistory = ({ versions }: OwnProps) => {
  const lang = useLang();

  return (
    <div className={styles.root}>
      {versions.map(({ text, date }) => (
        <div key={date} className={styles.version}>
          <div className={styles.label}>
            {lang('TtEditedVersion', {
              time: formatDateTime(lang, secondsToDate(date), { date: 'short', time: 'short' }),
            })}
          </div>
          <div className={styles.text} dir="auto">{renderText(text.text, ['br', 'emoji'])}</div>
        </div>
      ))}
    </div>
  );
};

export default memo(MessageEditHistory);
