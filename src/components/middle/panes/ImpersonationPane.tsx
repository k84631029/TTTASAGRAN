import { memo } from '../../../lib/teact/teact';
import { withGlobal } from '../../../global';

import type { ApiUser } from '../../../api/types';

import { selectImpersonatedContact } from '../../../global/selectors';
import { selectSharedSettings } from '../../../global/selectors/sharedState';

import useFrozenProps from '../../../hooks/useFrozenProps';
import useLang from '../../../hooks/useLang';
import useHeaderPane, { type PaneState } from '../hooks/useHeaderPane';

import Icon from '../../common/icons/Icon';

import styles from './ImpersonationPane.module.scss';

type OwnProps = {
  peerId: string;
  onPaneStateChange?: (state: PaneState) => void;
};

type StateProps = {
  impersonatedContact?: ApiUser;
};

const ImpersonationPane = ({
  peerId,
  impersonatedContact,
  onPaneStateChange,
}: OwnProps & StateProps) => {
  const lang = useLang();
  const isOpen = Boolean(impersonatedContact);

  const { impersonatedContact: renderingContact } = useFrozenProps({ impersonatedContact }, !isOpen);

  const { ref, shouldRender } = useHeaderPane({
    isOpen,
    measureKey: peerId,
    withResizeObserver: true,
    onStateChange: onPaneStateChange,
  });

  if (!shouldRender || !renderingContact) return undefined;

  const contactName = [renderingContact.firstName, renderingContact.lastName].filter(Boolean).join(' ');

  return (
    <div ref={ref} className={styles.root}>
      <Icon name="warning" className={styles.icon} />
      <span>{lang('TtImpersonationWarning', { name: contactName })}</span>
    </div>
  );
};

export default memo(withGlobal<OwnProps>(
  (global, { peerId }): Complete<StateProps> => {
    const { shouldWarnImpersonators } = selectSharedSettings(global);

    return {
      impersonatedContact: shouldWarnImpersonators ? selectImpersonatedContact(global, peerId) : undefined,
    };
  },
)(ImpersonationPane));
