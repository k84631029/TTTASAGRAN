import { memo, useState } from '../../../lib/teact/teact';
import { getActions, withGlobal } from '../../../global';

import type { ApiChat, ApiChatMember } from '../../../api/types';

import { isChatSuperGroup } from '../../../global/helpers';
import { selectChat } from '../../../global/selectors';
import { selectSharedSettings } from '../../../global/selectors/sharedState';
import { isUserId } from '../../../util/entities/ids';
import { formatDateTime, secondsToDate } from '../../../util/localization/dateFormat';
import { callApi } from '../../../api/gramjs';

import useLang from '../../../hooks/useLang';
import useLastCallback from '../../../hooks/useLastCallback';

import ListItem from '../../ui/ListItem';
import PrivateChatInfo from '../PrivateChatInfo';

type OwnProps = {
  chatId: string;
};

type StateProps = {
  chat?: ApiChat;
  shouldShowChatStats?: boolean;
  shouldShowAdminList?: boolean;
};

type ChatStats = {
  count: number;
  firstMessageDate?: number;
};

const ProfileExtraTools = ({
  chatId,
  chat,
  shouldShowChatStats,
  shouldShowAdminList,
}: OwnProps & StateProps) => {
  const { openChat } = getActions();

  const lang = useLang();

  const [stats, setStats] = useState<ChatStats | undefined>();
  const [admins, setAdmins] = useState<ApiChatMember[] | undefined>();
  const [isLoading, setIsLoading] = useState(false);

  const canShowStats = shouldShowChatStats && chat && isUserId(chatId);
  const canShowAdmins = shouldShowAdminList && chat && isChatSuperGroup(chat);

  const handleLoadStats = useLastCallback(async () => {
    if (!chat || isLoading) return;
    setIsLoading(true);
    const result = await callApi('fetchChatHistoryStats', { chat });
    setIsLoading(false);
    if (result) setStats(result);
  });

  const handleLoadAdmins = useLastCallback(async () => {
    if (!chat || isLoading) return;
    setIsLoading(true);
    const result = await callApi('fetchMembers', { chat, memberFilter: 'admin' });
    setIsLoading(false);
    if (result) setAdmins(result.members);
  });

  if (!canShowStats && !canShowAdmins) return undefined;

  return (
    <>
      {canShowStats && (
        <ListItem
          icon="calendar"
          iconBg="blue"
          multiline
          narrow
          ripple
          onClick={stats ? undefined : handleLoadStats}
        >
          <span className="title">
            {stats ? lang('TtChatStatsCount', { count: stats.count }) : lang('TtChatStatsLoad')}
          </span>
          <span className="subtitle">
            {stats?.firstMessageDate
              ? lang('TtChatStatsFirst', {
                date: formatDateTime(lang, secondsToDate(stats.firstMessageDate), { date: 'long', time: 'short' }),
              })
              : lang('TtChatStats')}
          </span>
        </ListItem>
      )}
      {canShowAdmins && !admins && (
        <ListItem
          icon="admin"
          iconBg="orange"
          multiline
          narrow
          ripple
          onClick={handleLoadAdmins}
        >
          <span className="title">{lang('TtAdminListLoad')}</span>
          <span className="subtitle">{lang('TtAdminList')}</span>
        </ListItem>
      )}
      {canShowAdmins && admins?.map((member) => (
        <ListItem
          key={member.userId}
          className="chat-item-clickable"
          onClick={() => openChat({ id: member.userId })}
        >
          <PrivateChatInfo
            userId={member.userId}
            status={member.isOwner ? lang('ChannelCreator') : member.rank || lang('ChannelAdmin')}
            forceShowSelf
          />
        </ListItem>
      ))}
    </>
  );
};

export default memo(withGlobal<OwnProps>(
  (global, { chatId }): Complete<StateProps> => {
    const { shouldShowChatStats, shouldShowAdminList } = selectSharedSettings(global);

    return {
      chat: selectChat(global, chatId),
      shouldShowChatStats,
      shouldShowAdminList,
    };
  },
)(ProfileExtraTools));
