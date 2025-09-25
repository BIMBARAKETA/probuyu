import type { ReactElement } from 'react';
import type { ApiTile } from '../../api/map';
import type { Role } from '../map/MapScreen';
import '../../core/fonts'; // Импортируем для инициализации шрифтов
import { colors } from '../../core/app_colors';
import { UpgradeButton } from '../../shared/buttons';
import { ModalHeader, TeamInfo, InfoBlock } from './widgets';

interface NewTileModalProps {
	tile: ApiTile;
	onClose: () => void;
	role: Role;
}

export default function NewTileModal({ tile, onClose, role }: NewTileModalProps): ReactElement {
	
	return (
		<div style={{ position: 'fixed', inset: 0, background: colors.blackTransparent, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 12, zIndex: 40 }} onClick={onClose}>
			<div style={{ background: colors.blue1, color: colors.white, borderRadius: 20, width: 358, height: 302, padding: 16, border: `2px solid ${colors.black}`, position: 'relative',boxSizing: 'border-box' }} onClick={(e) => e.stopPropagation()}>
				<ModalHeader title="Tile info" onClose={onClose} />
				<TeamInfo teamName="name team" ownerName="owner name" />
				<InfoBlock label="territory" value="south" position="left" />
				<InfoBlock label="level" value="1" position="right" />
				<UpgradeButton text="upgrade" />
			</div>
		</div>
	);
}