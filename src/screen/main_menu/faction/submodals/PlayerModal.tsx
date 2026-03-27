import { useEffect, useState } from 'react';
import type { ReactElement } from 'react';
import '../../../../core/fonts';
import { ModalContainer } from '../../../../shared/widgets/containers';
import { ContentContainer } from '../../../../shared/widgets/containers';
import { Button } from '../../../../shared/widgets';
import { TeamInfo, InfoBlock } from '../../../../shared/widgets/info';
import { colors } from '../../../../core/app_colors';
import { BoldTitle, SmallTextStroke, SmallTextFill, MediumValueTextStroke, MediumValueTextFill } from '../../../../core/text_styles';
import { fetchTileDetails } from '../../../../api/map';
import { fetchFactionById } from '../../../../api/fractions';
import { fetchUserStats, type UserStats } from '../../../../api/game';
import { useTranslation } from '../../../../localization';
import { getXpProgress } from '../../../../utils/xp';
import { getLocalizedZone } from '../../../../utils/zoneLocalization';
import attackIcon from '../../../../assets/common/attack.png';
import defendIcon from '../../../../assets/common/defend.png';
import starIcon from '../../../../assets/common/star.png';
import coinIcon from '../../../../assets/common/coin.png';

interface PlayerModalProps {
	playerName: string;
	userId: string;
	avatarUrl: string;
	level: number;
	experience?: number;
	attack: number;
	defense: number;
	stars: number;
	goldBalance: number;
	factionId?: string | null;
	factionRole?: 'OWNER' | 'OFFICER' | 'MEMBER' | null;
	onClose: () => void;
}

const rowStyle: React.CSSProperties = {
	fontFamily: 'Bowlby One SC',
	fontSize: 14,
	lineHeight: '22px',
	color: colors.white,
	marginBottom: 8,
};

export default function PlayerModal({ playerName, userId, avatarUrl, level, experience, attack, defense, stars, goldBalance, factionId, factionRole, onClose }: PlayerModalProps): ReactElement {
	const { t, language } = useTranslation();
	const isRussian = language === 'ru';
	const [stats, setStats] = useState<UserStats | null>(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [factionName, setFactionName] = useState('-');
	const [factionOwnerName, setFactionOwnerName] = useState('-');
	const [territoryValue, setTerritoryValue] = useState('-');
	const [roleValue, setRoleValue] = useState('—');
	const [factionTotalAttack, setFactionTotalAttack] = useState<number | null>(null);
	const [factionTotalDefense, setFactionTotalDefense] = useState<number | null>(null);
	const [factionAvatarUrl, setFactionAvatarUrl] = useState<string | null>(null);
	const xp = getXpProgress(experience ?? 0, level);
	const hasFaction = Boolean(factionId);
	/** Сдвиг контента ниже блока фракции (TeamInfo top=192, height=152, зазор до экономики 12px) */
	const factionBlockOffset = hasFaction ? 0 : 164;
	/** Без фракции: баланс и статистика ниже на 24px, сверху — текст «Не состоит во фракции» */
	const noFactionContentDrop = hasFaction ? 0 : 24;
	/** Как у ContentContainer `left={16}` — нижний отступ контента скролла */
	const modalContentInset = 16;
	const styleGameTop = 885 - factionBlockOffset + noFactionContentDrop;
	const styleGameHeight = 96;
	const styleGameBottom = styleGameTop + styleGameHeight;
	const factionContributionTop = 997 - factionBlockOffset + noFactionContentDrop;
	const factionContributionHeight = 100;
	const scrollPanelContentHeight =
		(hasFaction ? factionContributionTop + factionContributionHeight : styleGameBottom) + modalContentInset;

	const renderStatValue = (value: number | string | null | undefined): string => {
		if (value === null || value === undefined || value === '') return '—';
		return String(value);
	};

	const formatShort = (value: number | null | undefined): string => {
		if (value === null || value === undefined) return '—';
		const abs = Math.abs(value);
		if (abs >= 1_000_000_000) return `${+(value / 1_000_000_000).toFixed(1)}kkk`;
		if (abs >= 1_000_000) return `${+(value / 1_000_000).toFixed(1)}kk`;
		if (abs >= 1_000) return `${+(value / 1_000).toFixed(1)}k`;
		return String(value);
	};

	const renderLastSeen = (value: string | null | undefined): string => {
		if (!value) return t('player_header/profile/last_seen/long_ago');
		const date = new Date(value);
		if (Number.isNaN(date.getTime())) return t('player_header/profile/last_seen/long_ago');

		const now = new Date();
		const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
		const startOfSeenDay = new Date(date.getFullYear(), date.getMonth(), date.getDate());
		const diffDays = Math.floor((startOfToday.getTime() - startOfSeenDay.getTime()) / 86400000);

		if (diffDays <= 0) return t('player_header/profile/last_seen/today');
		if (diffDays === 1) return t('player_header/profile/last_seen/yesterday');
		if (diffDays >= 2 && diffDays <= 6) {
			const key = diffDays >= 2 && diffDays <= 4
				? 'player_header/profile/last_seen/days_ago_few'
				: 'player_header/profile/last_seen/days_ago_many';
			return t(key, { days: String(diffDays) });
		}
		if (diffDays <= 13) return t('player_header/profile/last_seen/one_week_ago');
		if (diffDays <= 20) return t('player_header/profile/last_seen/two_weeks_ago');
		if (diffDays <= 27) return t('player_header/profile/last_seen/three_weeks_ago');
		if (diffDays <= 34) return t('player_header/profile/last_seen/four_weeks_ago');
		return t('player_header/profile/last_seen/long_ago');
	};

	const lastSeenValue: string = loading ? t('player_header/profile/loading') : error || !stats ? t('player_header/profile/last_seen/long_ago') : renderLastSeen(stats.last_seen_at);

	useEffect(() => {
		let cancelled = false;
		setLoading(true);
		setError(null);
		fetchUserStats(userId)
			.then((data) => {
				if (!cancelled) {
					setStats(data);
				}
			})
			.catch((e) => {
				if (!cancelled) {
					setError(e instanceof Error ? e.message : 'Ошибка загрузки');
				}
			})
			.finally(() => {
				if (!cancelled) {
					setLoading(false);
				}
			});
		return () => {
			cancelled = true;
		};
	}, [userId]);

	useEffect(() => {
		let cancelled = false;
		const abort = new AbortController();

		const resolveRoleText = (role?: string | null): string => {
			if (role === 'OWNER') return t('map/faction/members_list/role_owner');
			if (role === 'OFFICER') return t('map/faction/members_list/role_officer');
			if (role === 'MEMBER') return t('map/faction/members_list/role_member');
			return '—';
		};

		const loadFactionMeta = async () => {
			try {
				setFactionName('-');
				setFactionOwnerName('-');
				setTerritoryValue('-');
				setRoleValue(resolveRoleText(factionRole));
				setFactionTotalAttack(null);
				setFactionTotalDefense(null);
				setFactionAvatarUrl(null);

				if (!factionId) {
					return;
				}

				const faction = await fetchFactionById(factionId, abort.signal);
				if (cancelled) return;

				setFactionName(faction.name || '-');
				setFactionOwnerName(faction.owner_name || '-');
				setFactionAvatarUrl(faction.avatar_url ?? null);
				if (faction.total_damage != null) {
					setFactionTotalAttack(faction.total_damage);
				}
				if (faction.total_defense != null) {
					setFactionTotalDefense(faction.total_defense);
				}

				if (!faction.capital_tile_id) {
					return;
				}

				try {
					const capitalTileDetails = await fetchTileDetails(faction.capital_tile_id, abort.signal);
					if (cancelled) return;
					setTerritoryValue(getLocalizedZone(capitalTileDetails.zone, t));
				} catch (capitalError) {
					console.warn('Failed to load capital tile details for player modal', { factionId, capitalError });
				}
			} catch (e) {
				if (!cancelled) {
					console.error('Failed to load faction meta for player modal', e);
				}
			}
		};

		loadFactionMeta();

		return () => {
			cancelled = true;
			abort.abort();
		};
	}, [factionId, factionRole, t]);

	return (
		<ModalContainer
			width={358}
			height={618}
			maxHeight={618}
			adaptiveHeight={true}
			topOffset={62}
			bottomOffset={88}
			title={t('player_header/title')}
			titleFontSize={isRussian ? 'calc(var(--font-size-title) + 2px)' : undefined}
			onClose={onClose}
			showCloseButton={false}
			animateAppear={true}
		>
			<Button
				text="X"
				top={16}
				right={16}
				width={34}
				height={34}
				onClick={onClose}
				zIndex={10}
				palette="red"
			/>
			<div
				className="player-modal-scroll-panel"
				style={{
					position: 'absolute',
					top: 62,
					left: '50%',
					height: 'calc(100% - 62px)',
					transform: 'translateX(-50%)',
					width: 358,
					overflowY: 'auto',
					overflowX: 'hidden',
					scrollbarWidth: 'none',
					msOverflowStyle: 'none',
					WebkitOverflowScrolling: 'touch',
					touchAction: 'pan-y',
				} as React.CSSProperties & { scrollbarWidth?: string; msOverflowStyle?: string }}
			>
				<style>{`
					.player-modal-scroll-panel::-webkit-scrollbar {
						display: none;
					}
				`}</style>
				<div
					style={{
						position: 'absolute',
						top: 0,
						left: '50%',
						transform: 'translateX(-50%)',
						width: 80,
						height: 80,
						borderRadius: '50%',
						border: `2px solid ${colors.black}`,
						overflow: 'hidden',
						background: colors.blue_dark_container,
					}}
				>
					<img
						src={avatarUrl}
						alt={playerName}
						style={{
							width: '100%',
							height: '100%',
							objectFit: 'cover',
							display: 'block',
						}}
					/>
				</div>
				<h3
					style={{
						...BoldTitle(),
						fontSize: isRussian ? 'calc(var(--font-size-title) + 2px)' : 'var(--font-size-title)',
						position: 'absolute',
						top: 92,
						left: '50%',
						transform: 'translateX(-50%)',
						margin: 0,
						color: 'transparent',
						WebkitTextStroke: `2.5px ${colors.black}`,
						textStroke: `2.5px ${colors.black}`,
						textAlign: 'center',
						whiteSpace: 'nowrap',
					} as React.CSSProperties}
				>
					{playerName}
				</h3>
				<h3
					style={{
						...BoldTitle(),
						fontSize: isRussian ? 'calc(var(--font-size-title) + 2px)' : 'var(--font-size-title)',
						position: 'absolute',
						top: 92,
						left: '50%',
						transform: 'translateX(-50%)',
						margin: 0,
						color: colors.white,
						WebkitTextStroke: '0 transparent',
						textStroke: '0 transparent',
						textShadow: 'none',
						textAlign: 'center',
						whiteSpace: 'nowrap',
					} as React.CSSProperties}
				>
					{playerName}
				</h3>
				<div
					style={{
						position: 'absolute',
						top: 124,
						left: '50%',
						transform: 'translateX(-50%)',
						width: 240,
						height: 16,
						background: 'rgba(0, 0, 0, 0.4)',
						border: `1px solid ${colors.black}`,
						borderRadius: 6,
						boxShadow: 'inset 0px 4px 0 rgba(255,255,255,0.1)',
					}}
				>
					<div
						style={{
							position: 'absolute',
							top: 0,
							left: 0,
							width: `${xp.progressPercent}%`,
							height: '100%',
							background: colors.green,
							border: `1px solid ${colors.black}`,
							borderRadius: 6,
							boxShadow: 'inset 0px 2px 0 rgba(255,255,255,0.5)',
							transition: 'width 0.3s ease',
						}}
					/>
					<div
						style={{
							position: 'absolute',
							top: -4,
							left: 0,
							display: 'flex',
							alignItems: 'center',
							justifyContent: 'center',
							width: 36,
							height: 22,
							background: colors.green,
							border: `1px solid ${colors.black}`,
							borderRadius: 8,
							boxShadow: 'inset 0px 4px 0 rgba(255,255,255,0.4)',
						}}
					>
						<span
							style={{
								fontFamily: 'Bowlby One SC, cursive, sans-serif',
								fontSize: 16,
								color: colors.white,
								WebkitTextStroke: `0.5px ${colors.black}`,
							} as React.CSSProperties}
						>
							{level}
						</span>
					</div>
				</div>
				<div
					style={{
						position: 'absolute',
						top: 150,
						left: '50%',
						transform: 'translateX(-50%)',
						display: 'inline-flex',
						alignItems: 'center',
						height: 32,
						gap: 8,
						padding: '4px 10px',
						borderRadius: 8,
						width: 'fit-content',
						maxWidth: 326,
						boxSizing: 'border-box',
					}}
				>
					<div
						style={{
							...MediumValueTextFill(),
							fontSize: 16,
							letterSpacing: '-1px',
							whiteSpace: 'nowrap',
							WebkitTextStroke: `2px ${colors.black}`,
							textStroke: `2px ${colors.black}`,
							paintOrder: 'stroke fill',
							WebkitFontSmoothing: 'antialiased',
							textRendering: 'geometricPrecision',
						} as React.CSSProperties}
					>
						{t('player_header/profile/last_seen/title')}
					</div>
					<div
						style={{
							...MediumValueTextFill(),
							fontSize: 16,
							letterSpacing: '-1px',
							whiteSpace: 'nowrap',
							WebkitTextStroke: `2px ${colors.black}`,
							textStroke: `2px ${colors.black}`,
							paintOrder: 'stroke fill',
							WebkitFontSmoothing: 'antialiased',
							textRendering: 'geometricPrecision',
						} as React.CSSProperties}
					>
						{lastSeenValue}
					</div>
				</div>
				{hasFaction && (
					<TeamInfo
						teamName={factionName}
						ownerName={factionOwnerName}
						top={192}
						width={326}
						height={152}
						gerbImageUrl={factionAvatarUrl}
					>
						<InfoBlock
							top={94}
							left={-1}
							width={162.5}
							height={58}
							leftLabel={t('map/tile_info/territory')}
							leftValue={territoryValue}
							rightLabel={t('map/faction/members_list/label_role')}
							rightValue={roleValue}
							borderRadius={0}
						/>
					</TeamInfo>
				)}
				{!hasFaction && (
					<div
						style={{
							position: 'absolute',
							top: 184,
							left: 16,
							width: 326,
							height: 24,
							display: 'flex',
							alignItems: 'center',
							justifyContent: 'center',
							boxSizing: 'border-box',
							zIndex: 3,
						}}
					>
						<div
							style={{
								...MediumValueTextFill(),
								fontSize: 16,
								lineHeight: '24px',
								textAlign: 'center',
								whiteSpace: 'nowrap',
								WebkitTextStroke: `2px ${colors.black}`,
								textStroke: `2px ${colors.black}`,
								paintOrder: 'stroke fill',
							} as React.CSSProperties}
						>
							{t('player_header/no_faction')}
						</div>
					</div>
				)}
				<ContentContainer
					title={t('player_header/economy/currency_balance')}
					width={326}
					height={199}
					top={356 - factionBlockOffset + noFactionContentDrop}
					left={16}
				>
					{(() => {
						const cardWidth = 151;
						const cardHeight = 66;
						const leftCol = 8;
						const rightCol = 167;
						const row1Top = 8;
						const row2Top = 80;
						const iconTop = 18;
						const textLeft = 46;
						const valueTop = 24;

						const cardStyle = (top: number, left: number): React.CSSProperties => ({
							position: 'absolute',
							top,
							left,
							width: cardWidth,
							height: cardHeight,
							background: colors.blue_container,
							border: `1px solid ${colors.black}`,
							borderRadius: 8,
							boxShadow: `inset 0 -5px 0 0 ${colors.blue_grad_medium}, inset 0 -6px 0 0 ${colors.blue_elem_shadow_bright}`,
							overflow: 'hidden',
							zIndex: 25,
						});

						const labelFontSize = isRussian ? 10 : 12;

						return (
							<>
								<div style={cardStyle(row1Top, leftCol)}>
									<img src={attackIcon} alt="attack" style={{ position: 'absolute', top: iconTop, left: 12, width: 26, height: 26, transform: 'scaleX(-1)', pointerEvents: 'none' }} />
									<div style={{ ...SmallTextStroke(), position: 'absolute', top: 6, left: textLeft, fontSize: labelFontSize } as React.CSSProperties}>{t('player_header/talent/attack')}</div>
									<div style={{ ...SmallTextFill(), position: 'absolute', top: 6, left: textLeft, fontSize: labelFontSize, color: colors.blue_font_outline, textShadow: `0px 1px 0px ${colors.blue_font}` } as React.CSSProperties}>{t('player_header/talent/attack')}</div>
									<div style={{ ...MediumValueTextStroke(), position: 'absolute', top: valueTop, left: textLeft, fontSize: 18 } as React.CSSProperties}>{attack}</div>
									<div style={{ ...MediumValueTextFill(), position: 'absolute', top: valueTop, left: textLeft, fontSize: 18 } as React.CSSProperties}>{attack}</div>
								</div>

								<div style={cardStyle(row1Top, rightCol)}>
									<img src={defendIcon} alt="defense" style={{ position: 'absolute', top: iconTop, left: 12, width: 26, height: 26, pointerEvents: 'none' }} />
									<div style={{ ...SmallTextStroke(), position: 'absolute', top: 6, left: textLeft, fontSize: labelFontSize } as React.CSSProperties}>{t('player_header/talent/defence')}</div>
									<div style={{ ...SmallTextFill(), position: 'absolute', top: 6, left: textLeft, fontSize: labelFontSize, color: colors.blue_font_outline, textShadow: `0px 1px 0px ${colors.blue_font}` } as React.CSSProperties}>{t('player_header/talent/defence')}</div>
									<div style={{ ...MediumValueTextStroke(), position: 'absolute', top: valueTop, left: textLeft, fontSize: 18 } as React.CSSProperties}>{defense}</div>
									<div style={{ ...MediumValueTextFill(), position: 'absolute', top: valueTop, left: textLeft, fontSize: 18 } as React.CSSProperties}>{defense}</div>
								</div>

								<div style={cardStyle(row2Top, leftCol)}>
									<img src={starIcon} alt="stars" style={{ position: 'absolute', top: iconTop, left: 12, width: 26, height: 26, pointerEvents: 'none' }} />
									<div style={{ ...SmallTextStroke(), position: 'absolute', top: 6, left: textLeft, fontSize: labelFontSize } as React.CSSProperties}>{t('player_header/economy/stars')}</div>
									<div style={{ ...SmallTextFill(), position: 'absolute', top: 6, left: textLeft, fontSize: labelFontSize, color: colors.blue_font_outline, textShadow: `0px 1px 0px ${colors.blue_font}` } as React.CSSProperties}>{t('player_header/economy/stars')}</div>
									<div style={{ ...MediumValueTextStroke(), position: 'absolute', top: valueTop, left: textLeft, fontSize: 18 } as React.CSSProperties}>{stars}</div>
									<div style={{ ...MediumValueTextFill(), position: 'absolute', top: valueTop, left: textLeft, fontSize: 18 } as React.CSSProperties}>{stars}</div>
								</div>

								<div style={cardStyle(row2Top, rightCol)}>
									<img src={coinIcon} alt="gold" style={{ position: 'absolute', top: iconTop, left: 12, width: 26, height: 26, transform: 'scaleX(-1)', pointerEvents: 'none' }} />
									<div style={{ ...SmallTextStroke(), position: 'absolute', top: 6, left: textLeft, fontSize: labelFontSize } as React.CSSProperties}>{t('player_header/economy/gold')}</div>
									<div style={{ ...SmallTextFill(), position: 'absolute', top: 6, left: textLeft, fontSize: labelFontSize, color: colors.blue_font_outline, textShadow: `0px 1px 0px ${colors.blue_font}` } as React.CSSProperties}>{t('player_header/economy/gold')}</div>
									<div style={{ ...MediumValueTextStroke(), position: 'absolute', top: valueTop, left: textLeft, fontSize: 18 } as React.CSSProperties}>{goldBalance}</div>
									<div style={{ ...MediumValueTextFill(), position: 'absolute', top: valueTop, left: textLeft, fontSize: 18 } as React.CSSProperties}>{goldBalance}</div>
								</div>
							</>
						);
					})()}
				</ContentContainer>
				<ContentContainer
					title={t('player_header/profile/stats/title')}
					width={326}
					height={302}
					top={567 - factionBlockOffset + noFactionContentDrop}
					left={16}
				>
					<div style={{ position: 'relative', width: 'calc(100% + 16px)', height: 'calc(100% + 16px)', margin: -8, boxSizing: 'border-box' }}>
						<div
							className="player-stats-scroll"
							style={{
								height: '100%',
								overflowY: 'auto',
								overflowX: 'hidden',
								scrollbarWidth: 'none',
								msOverflowStyle: 'none',
								boxSizing: 'border-box',
							} as React.CSSProperties & { scrollbarWidth?: string; msOverflowStyle?: string }}
						>
							<style>{`
								.player-stats-scroll::-webkit-scrollbar {
									display: none;
								}
							`}</style>
						{loading && (
							<div style={{ ...rowStyle, marginTop: 8 }}>{t('player_header/profile/loading')}</div>
						)}
						{error && !loading && (
							<div style={{ ...rowStyle, marginTop: 8, color: colors.red }}>{t('player_header/profile/failed_load')}</div>
						)}
						{!loading && !error && stats && (
							<div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
								{[
									{ labelKey: 'player_header/profile/stats/captured_cells', value: renderStatValue(stats.cells_captured) },
									{ labelKey: 'player_header/profile/stats/solo_captures', value: renderStatValue(stats.solo_captures) },
									{ labelKey: 'player_header/profile/stats/solo_defenses', value: renderStatValue(stats.solo_defenses) },
									{ labelKey: 'player_header/profile/stats/battles_initiated', value: renderStatValue(stats.battles_initiated) },
									{ labelKey: 'player_header/profile/stats/last_battle_hits', value: renderStatValue(stats.last_hit_count) },
									{ labelKey: 'player_header/profile/stats/total_damage', value: renderStatValue(stats.total_damage) },
									{ labelKey: 'player_header/profile/stats/total_defense', value: renderStatValue(stats.total_defense) },
									{ labelKey: 'player_header/profile/stats/gold_invested', value: renderStatValue(stats.total_tile_upgrade_gold) },
								].map((item) => (
									<div
										key={item.labelKey}
										style={{
											display: 'grid',
											gridTemplateColumns: '1fr 1fr 1fr',
											alignItems: 'center',
											padding: '2px 4px',
											borderBottom: `1px solid ${colors.blue_light_bright_container}`,
										}}
									>
										<div
											style={{
												...MediumValueTextFill(),
												fontSize: 18,
												whiteSpace: 'nowrap',
												WebkitTextStroke: `2px ${colors.black}`,
												textStroke: `2px ${colors.black}`,
												paintOrder: 'stroke fill',
												WebkitFontSmoothing: 'antialiased',
												textRendering: 'geometricPrecision',
											} as React.CSSProperties}
										>
											{t(item.labelKey)}
										</div>
										<div />
										<div
											style={{
												...MediumValueTextFill(),
												fontSize: 18,
												textAlign: 'right',
												paddingRight: 4,
												WebkitTextStroke: `2px ${colors.black}`,
												textStroke: `2px ${colors.black}`,
												paintOrder: 'stroke fill',
												WebkitFontSmoothing: 'antialiased',
												textRendering: 'geometricPrecision',
											} as React.CSSProperties}
										>
											{item.value}
										</div>
									</div>
								))}
							</div>
						)}
						</div>
					</div>
				</ContentContainer>
		{(() => {
				const totalDmg = stats?.total_damage ?? 0;
				const totalDef = stats?.total_defense ?? 0;
				const totalCombat = totalDmg + totalDef;
				const defShare = totalCombat > 0 ? totalDef / totalCombat : 0.5;
				const atkShare = totalCombat > 0 ? totalDmg / totalCombat : 0.5;
				const defensePercent = totalCombat > 0 ? (totalDef / totalCombat) * 100 : 0;
				const base = 14;
				const defSize = Math.round(base * (0.75 + defShare * 1.25));
				const atkSize = Math.round(base * (0.75 + atkShare * 1.25));
				return (
		<ContentContainer
			title=""
			width={326}
			height={96}
			top={styleGameTop}
			left={16}
			headerAreaHeight={32}
			headerExtra={
				<>
					<div style={{ ...MediumValueTextStroke(), position: 'absolute', top: 4, left: 0, right: 0, textAlign: 'center', fontSize: 20, zIndex: 20 } as React.CSSProperties}>
						{t('player_header/style/title')}
					</div>
					<div style={{ ...MediumValueTextFill(), position: 'absolute', top: 4, left: 0, right: 0, textAlign: 'center', fontSize: 20, zIndex: 20 } as React.CSSProperties}>
						{t('player_header/style/title')}
					</div>
				</>
			}
		>
			{/* Враппер на весь inner container */}
			<div style={{ position: 'absolute', inset: 0 }}>
			{/* Защита — слева сверху */}
			<div style={{ ...MediumValueTextStroke(), position: 'absolute', top: 8, left: 8, fontSize: defSize, zIndex: 2 } as React.CSSProperties}>
				{t('player_header/style/defense')}
			</div>
			<div style={{ ...MediumValueTextFill(), position: 'absolute', top: 8, left: 8, fontSize: defSize, zIndex: 2 } as React.CSSProperties}>
				{t('player_header/style/defense')}
			</div>
			{/* Атака — справа сверху */}
			<div style={{ ...MediumValueTextStroke(), position: 'absolute', top: 8, right: 8, fontSize: atkSize, zIndex: 2 } as React.CSSProperties}>
				{t('player_header/style/attack')}
			</div>
			<div style={{ ...MediumValueTextFill(), position: 'absolute', top: 8, right: 8, fontSize: atkSize, zIndex: 2 } as React.CSSProperties}>
				{t('player_header/style/attack')}
			</div>
				{/* Числа + прогрессбар — снизу */}
				<div style={{ position: 'absolute', bottom: 0, left: 8, right: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
					<div style={{ ...MediumValueTextFill(), fontSize: 14, WebkitTextStroke: `2px ${colors.black}`, textStroke: `2px ${colors.black}`, paintOrder: 'stroke fill', whiteSpace: 'nowrap', flexShrink: 0 } as React.CSSProperties}>
						{formatShort(totalDef)}
					</div>
					<div style={{ flex: 1, height: 16, background: colors.red, border: `1px solid ${colors.black}`, borderRadius: 6, boxShadow: 'inset 0px 4px 0 rgba(255,255,255,0.1)', position: 'relative', minWidth: 0 }}>
						<div style={{ position: 'absolute', top: 0, left: 0, width: `${defensePercent}%`, height: '100%', background: colors.green, border: `1px solid ${colors.black}`, borderRadius: 6, boxShadow: 'inset 0px 3px 0 rgba(255,255,255,0.5)', transition: 'width 0.3s ease' }} />
					</div>
					<div style={{ ...MediumValueTextFill(), fontSize: 14, WebkitTextStroke: `2px ${colors.black}`, textStroke: `2px ${colors.black}`, paintOrder: 'stroke fill', whiteSpace: 'nowrap', flexShrink: 0 } as React.CSSProperties}>
						{formatShort(totalDmg)}
					</div>
				</div>
			</div>
		</ContentContainer>
				);
			})()}
	{hasFaction &&
		(() => {
			const playerDmg = stats?.total_damage ?? null;
			const factionDmg = factionTotalAttack ?? null;
			const attackContribLabel = `${formatShort(playerDmg)} / ${formatShort(factionDmg)}`;
			const playerDefContrib = stats?.total_defense ?? null;
			const factionDefContrib = factionTotalDefense ?? null;
			const defenseContribLabel = `${formatShort(playerDefContrib)} / ${formatShort(factionDefContrib)}`;
			const textStyle = {
				...MediumValueTextFill(),
				fontSize: 14,
				WebkitTextStroke: `3px ${colors.black}`,
				textStroke: `3px ${colors.black}`,
				paintOrder: 'stroke fill',
				whiteSpace: 'nowrap',
			} as React.CSSProperties;
			return (
				<ContentContainer
					title={t('player_header/faction_contribution/title')}
					width={326}
					height={100}
					top={factionContributionTop}
					left={16}
				>
					<div style={{ position: 'relative', height: '100%' }}>
						<div style={{ position: 'absolute', bottom: -8, left: 8, display: 'flex', alignItems: 'baseline', gap: 6 }}>
							<div style={textStyle}>{t('player_header/style/defense')}</div>
							<div style={textStyle}>{defenseContribLabel}</div>
						</div>
						<div style={{ position: 'absolute', top: -4, left: 8, display: 'flex', alignItems: 'baseline', gap: 6 }}>
							<div style={textStyle}>{t('player_header/style/attack')}</div>
							<div style={textStyle}>{attackContribLabel}</div>
						</div>
					</div>
				</ContentContainer>
			);
		})()}
			<div style={{ position: 'relative', width: '100%', height: scrollPanelContentHeight, pointerEvents: 'none' }} />
			</div>
		</ModalContainer>
	);
}
