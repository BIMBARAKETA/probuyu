import { useEffect, useState } from 'react';
import type { ReactElement } from 'react';
import '../../../../core/fonts';
import { ModalContainer } from '../../../../shared/widgets/containers';
import { Button } from '../../../../shared/widgets';
import { colors } from '../../../../core/app_colors';
import { fetchUserStats, type UserStats } from '../../../../api/game';

interface PlayerModalProps {
	playerName: string;
	userId: string;
	onClose: () => void;
}

const rowStyle: React.CSSProperties = {
	fontFamily: 'Bowlby One SC',
	fontSize: 14,
	lineHeight: '22px',
	color: colors.white,
	marginBottom: 8,
};

export default function PlayerModal({ playerName, userId, onClose }: PlayerModalProps): ReactElement {
	const [stats, setStats] = useState<UserStats | null>(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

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

	const renderValue = (value: number | undefined) =>
		value !== undefined && value !== null ? value : '—';
	const renderLastSeen = (value: string | null | undefined) => {
		if (!value) {
			return '—';
		}
		const date = new Date(value);
		if (Number.isNaN(date.getTime())) {
			return '—';
		}
		return date.toLocaleString('ru-RU');
	};

	return (
		<ModalContainer
			width={358}
			height={340}
			title={playerName}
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
			<div style={{ position: 'absolute', top: 60, left: 16, right: 16, maxHeight: 260, overflowY: 'auto' }}>
				{loading && <div style={rowStyle}>Загрузка...</div>}
				{error && <div style={{ ...rowStyle, color: colors.red }}>{error}</div>}
				{!loading && !error && stats && (
					<>
						<div style={rowStyle}>Захвачено клеток: {renderValue(stats.cells_captured)}</div>
						<div style={rowStyle}>Соло захватов: {renderValue(stats.solo_captures)}</div>
						<div style={rowStyle}>Соло защит: {renderValue(stats.solo_defenses)}</div>
						<div style={rowStyle}>Инициировано боёв: {renderValue(stats.battles_initiated)}</div>
						<div style={rowStyle}>Ударов в последнем бою: {renderValue(stats.last_hit_count)}</div>
						<div style={rowStyle}>Всего урона: {renderValue(stats.total_damage)}</div>
						<div style={rowStyle}>Всего защиты: {renderValue(stats.total_defense)}</div>
						<div style={rowStyle}>Золота вложено в улучшение клеток: {renderValue(stats.total_tile_upgrade_gold)}</div>
						<div style={rowStyle}>Был в сети: {renderLastSeen(stats.last_seen_at)}</div>
					</>
				)}
			</div>
		</ModalContainer>
	);
}
