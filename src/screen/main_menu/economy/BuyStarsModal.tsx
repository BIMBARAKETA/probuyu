import type { ReactElement } from 'react';
import React, { useEffect, useMemo, useState } from 'react';
import { colors } from '../../../core/app_colors';
import { MediumValueTextFill, MediumValueTextStroke } from '../../../core/text_styles';
import ModalContainer from '../../../shared/widgets/containers/ModalContainer';
import { Button } from '../../../shared/widgets';
import starIcon from '../../../assets/main_menu/star.svg?url';
import { createInvoice, fetchPacks, type Pack } from '../../../api/stars';

interface BuyStarsModalProps {
	onClose: () => void;
	onPurchased?: () => void;
}

export default function BuyStarsModal({ onClose, onPurchased }: BuyStarsModalProps): ReactElement {
	const [packs, setPacks] = useState<Pack[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [creatingFor, setCreatingFor] = useState<string | null>(null);

	useEffect(() => {
		const controller = new AbortController();
		(async () => {
			try {
				setLoading(true);
				const list = await fetchPacks(controller.signal);
				setPacks(list);
				setError(null);
			} catch (e) {
				setError(e instanceof Error ? e.message : 'Failed to load packs');
			} finally {
				setLoading(false);
			}
		})();
		return () => controller.abort();
	}, []);

	const sortedPacks = useMemo(() => {
		return [...packs].sort((a, b) => a.xtr_amount - b.xtr_amount);
	}, [packs]);

	async function handleBuy(pack: Pack) {
		try {
			setCreatingFor(pack.code);
			const { invoice_url } = await createInvoice(pack.code);
			if (window.Telegram?.WebApp && typeof window.Telegram.WebApp.openInvoice === 'function') {
				window.Telegram.WebApp.openInvoice(invoice_url, (status: string) => {
					// status: 'paid' | 'cancelled' | 'failed' | 'pending'
					if (status === 'paid' && onPurchased) onPurchased();
				});
			} else if (window.Telegram?.WebApp && typeof window.Telegram.WebApp.openLink === 'function') {
				window.Telegram.WebApp.openLink(invoice_url);
				if (onPurchased) onPurchased();
			} else {
				window.open(invoice_url, '_blank');
				if (onPurchased) onPurchased();
			}
		} catch (e) {
			setError(e instanceof Error ? e.message : 'Failed to create invoice');
		} finally {
			setCreatingFor(null);
		}
	}

	return (
		<ModalContainer onClose={onClose} width={358} height={520} title="Buy Stars">
			<div style={{ position: 'absolute', top: 60, left: 16, right: 16, bottom: 16, overflowY: 'auto', overflowX: 'hidden' }}>
				{loading && (
					<div style={{ ...MediumValueTextFill(), textAlign: 'center' } as React.CSSProperties}>Loading…</div>
				)}
				{!loading && error && (
					<div style={{ ...MediumValueTextFill(), color: '#ff8080', whiteSpace: 'pre-wrap' } as React.CSSProperties}>{error}</div>
				)}
				{!loading && !error && sortedPacks.map((pack) => (
					<div key={pack.code} style={{ position: 'relative', width: 326, height: 76, background: colors.blue_container, border: `1px solid ${colors.black}`, borderRadius: 8, boxShadow: `inset 0 -5px 0 0 ${colors.blue_grad_medium}, inset 0 -6px 0 0 ${colors.blue_elem_shadow_bright}`, marginBottom: 12, overflow: 'hidden' }}>
						<img src={starIcon} alt="star" style={{ position: 'absolute', top: 14, left: 12, width: 28, height: 28, pointerEvents: 'none' }} />
						<div style={{ position: 'absolute', top: 12, left: 48, ...MediumValueTextStroke(), fontSize: 16 } as React.CSSProperties}>{pack.code}</div>
						<div style={{ position: 'absolute', top: 12, left: 48, ...MediumValueTextFill(), fontSize: 16 } as React.CSSProperties}>{pack.code}</div>
						<div style={{ position: 'absolute', top: 34, left: 48, ...MediumValueTextStroke(), fontSize: 14 } as React.CSSProperties}>{pack.xtr_amount} XTR → {pack.app_stars_amount} Stars</div>
						<div style={{ position: 'absolute', top: 34, left: 48, ...MediumValueTextFill(), fontSize: 14 } as React.CSSProperties}>{pack.xtr_amount} XTR → {pack.app_stars_amount} Stars</div>
						<Button
							text={creatingFor === pack.code ? 'Processing…' : 'Buy'}
							width={90}
							height={44}
							top={16}
							right={12}
							palette="green"
							onClick={() => handleBuy(pack)}
						/>
					</div>
				))}
			</div>
		</ModalContainer>
	);
}


