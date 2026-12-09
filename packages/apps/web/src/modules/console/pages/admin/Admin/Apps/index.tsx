import DeliveryState from '@/modules/console/components/DeliveryState';
import Empty from '@/modules/console/components/Empty';
import Line from '@/modules/console/components/Line';
import Section from '@/modules/console/components/Section';
import SettingsPage from '@/modules/console/components/SettingsPage';
import { consoleApi } from '@/modules/console/api/api';
import { consoleErrorMessage } from '@/modules/console/utils/console-error';
import { ago, host } from '@/modules/console/utils/format';
import { useQuery } from '@omni/ui/hooks/api/use-query';
import { Plural, useLingui } from '@lingui/react/macro';

const Apps = () => {
    const { t } = useLingui();
    const apps = useQuery('apps', () => consoleApi.apps());
    const data = apps.data;

    return (
        <SettingsPage title={t`Apps`} note={t`The apps that sign in with Omni, and what Omni tells them. Omni reads these from its environment.`}>
            {apps.error !== undefined ? <Empty>{consoleErrorMessage(apps.error)}</Empty> : null}
            {data === undefined ? null : (
                <>
                    <Section title={t`Sign-in`} note={t`Where each app returns after sign-in. New accounts sign up in Omni unless the app has its own.`}>
                        {data.apps.map((app, index) => (
                            <Line key={app.id} title={app.id} detail={host(app.url)} isMono>
                                {app.signUpUrl === undefined ? null : <span className='hidden sm:inline'>{t`Its own sign-up`}</span>}
                                {index === 0 ? <span className='inline-flex h-5 items-center rounded-full border border-line px-2 text-[11.5px]'>{t`Home`}</span> : null}
                            </Line>
                        ))}
                    </Section>

                    <Section title={t`Backend`} note={t`Omni sends every event to the webhooks, and asks about organization seats before an invitation is accepted.`}>
                        <Line title={t`Webhooks`} detail={data.webhookUrls.length === 0 ? t`Not set` : data.webhookUrls.map(host).join(', ')} isMono={data.webhookUrls.length > 0}>
                            <Plural value={data.events.length} one='# event' other='# events' />
                        </Line>
                        <Line title={t`Organization seats`} detail={data.membershipHookUrl === '' ? t`Not set: every invitation is accepted` : host(data.membershipHookUrl)} isMono={data.membershipHookUrl !== ''} />
                        <Line title={t`Service key`} detail={`••••••••${data.serviceKey}`} isMono />
                    </Section>

                    <Section title={t`Deliveries`} note={t`The last webhooks Omni sent.`}>
                        {data.deliveries.pending === 0 && data.deliveries.failed === 0 ? null : (
                            <div className='flex gap-4 border-b border-line px-4 py-2.5 text-[12.5px] text-muted'>
                                {data.deliveries.pending === 0 ? null : <span><Plural value={data.deliveries.pending} one='# waiting' other='# waiting' /></span>}
                                {data.deliveries.failed === 0 ? null : <span className='text-danger'><Plural value={data.deliveries.failed} one='# failed' other='# failed' /></span>}
                            </div>
                        )}
                        {data.deliveries.recent.length === 0 ? <p className='px-4 py-4 text-[12.5px] text-muted'>{data.webhookUrls.length === 0 ? t`No webhook receiver is set.` : t`Nothing sent yet.`}</p> : null}
                        {data.deliveries.recent.map((delivery) => (
                            <div key={`${delivery.id} ${delivery.url}`} className='flex min-h-10 items-center gap-2.5 border-b border-line px-4 py-2 last:border-b-0'>
                                <DeliveryState state={delivery.state} />
                                <span className='font-mono text-[12px]'>{delivery.type}</span>
                                {data.webhookUrls.length > 1 ? <span className='hidden min-w-0 truncate font-mono text-[11.5px] text-faint sm:inline'>{host(delivery.url)}</span> : null}
                                {delivery.error === null ? null : <span className='hidden min-w-0 truncate font-mono text-[11.5px] text-faint sm:inline'>{delivery.error}</span>}
                                <span className='ms-auto shrink-0 text-[12px] text-muted'>
                                    {delivery.state === 'retrying'
                                        ? <Plural value={delivery.attempts} one='# try so far' other='# tries so far' />
                                        : ago(delivery.finishedAt ?? delivery.occurredAt)}
                                </span>
                            </div>
                        ))}
                    </Section>
                </>
            )}
        </SettingsPage>
    );
};

export default Apps;
