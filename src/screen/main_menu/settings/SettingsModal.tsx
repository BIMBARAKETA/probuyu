import type { ReactElement } from 'react';
import React from 'react';
import { fetchUserProfile, type UserProfile, updateUserProfile, uploadUserAvatar } from '../../../api/game';
import { colors } from '../../../core/app_colors';
import SubmenuHeader from '../widgets/SubmenuHeader';
import { type NavItemKey } from '../faction/widgets/MainMenuFooter';
import Selector from '../../../shared/widgets/active_elements/Selector';
import Button from '../../../shared/widgets/active_elements/Button';
import background from '../../../assets/main_menu/menu_background.png';
import penIcon from '../../../assets/tile-info/pen.svg';
import AdditionalBluePanel from '../../../shared/widgets/containers/AdditionalBluePanel';
import { MediumValueTextFill, MediumValueTextStroke } from '../../../core/text_styles';
import { useTranslation, useLanguage, useLanguageSwitcher } from '../../../localization';
import { useUserProfile } from '../../../contexts/UserProfileContext';

interface SettingsModalProps {
	activeMenuItem: NavItemKey;
	onNavigate: (item: NavItemKey) => void;
}

export default function SettingsModal({ activeMenuItem, onNavigate }: SettingsModalProps): ReactElement {
	void activeMenuItem;
	void onNavigate;
	const { t } = useTranslation();
	const { language: currentLang, setLanguage } = useLanguage();
	const { refetch: refetchGlobalProfile } = useUserProfile();
	const [profile, setProfile] = React.useState<UserProfile | null>(null);
	const [name, setName] = React.useState<string>('');
	const fileInputRef = React.useRef<HTMLInputElement>(null);
	const [avatarPreviewUrl, setAvatarPreviewUrl] = React.useState<string | null>(null);
	const [pendingAvatarFile, setPendingAvatarFile] = React.useState<File | null>(null);

	// Получаем опции языка (без немедленного применения)
	const languageSwitcher = useLanguageSwitcher({});
	const [pendingLanguage, setPendingLanguage] = React.useState<string>(currentLang);

	React.useEffect(() => {
		fetchUserProfile().then(setProfile).catch(() => {});
	}, []);
	React.useEffect(() => {
		if (profile?.username || profile?.first_name) {
			setName(profile.username ?? profile.first_name);
		}
	}, [profile?.first_name]);
	React.useEffect(() => {
		if (profile?.photo_url) {
			setAvatarPreviewUrl(profile.photo_url);
		}
	}, [profile?.photo_url]);

	return (
		<>
			{/* Background */}
			<div style={{
				position: 'fixed',
				top: 0,
				left: 0,
				right: 0,
				bottom: 0,
				backgroundColor: colors.blue_dark_container,
				background: `url(${background}) repeat`,
				backgroundSize: 'contain',
				zIndex: 59,
			}} />

		{/* Main content container */}
	<div style={{
		position: 'fixed',
		top: 'calc(122px + var(--safe-area-top))',
		left: 0,
			right: 0,
			bottom: 94, // место под нижний футер (60px) + фоновый блок (34px) // место под футер
			width: '100vw',
			background: colors.blue_dark_container,
			display: 'flex',
				flexDirection: 'column',
				zIndex: 60,
				overflow: 'hidden',
				borderRadius: '10px 10px 0 0',
			}}>
				<SubmenuHeader title={t('player_header/settings/title')} />

				{/* CSS для скрытия скроллбара */}
				<style>{`
					.settings-scroll-panel::-webkit-scrollbar {
						display: none;
					}
				`}</style>

				{/* Скролл-панель, как в Economy/Chest: высота привязана к хедеру и футеру */}
				<div
					className="settings-scroll-panel"
					style={{
						position: 'absolute',
						top: 64,
						left: '50%',
						transform: 'translateX(-50%)',
						width: 358,
						bottom: 0, // Убрали отступ под кнопку
						display: 'flex',
						flexDirection: 'column',
						alignItems: 'center',
						paddingTop: 24,
						paddingBottom: 24, // Добавили отступ внизу для кнопки
						overflowY: 'auto',
						overflowX: 'hidden',
						scrollbarWidth: 'none',
						msOverflowStyle: 'none',
					} as React.CSSProperties & { scrollbarWidth?: string; msOverflowStyle?: string }}
				>
					{/* Avatar and Name – dark container without top light strip */}
					<div style={{ position: 'relative', width: 358, height: 220, marginBottom: 12, flexShrink: 0 }}>
						<AdditionalBluePanel
							anchor="top"
							top={0}
							left={0}
							width={358}
							height={220}
							zIndex={0}
							withBlackBorder={true}
							borderRadius="12px"
							background={`linear-gradient(to bottom, ${colors.blue_grad_bright}, ${colors.blue_container})`}
						/>
						{/* Hidden file input for avatar change */}
						<input
							ref={fileInputRef}
							type="file"
							accept="image/*"
							style={{ display: 'none' }}
						onChange={(e) => {
							const file = e.target.files?.[0];
							if (!file) return;
							// Только локальный превью — загрузка произойдёт при нажатии Save
							setPendingAvatarFile(file);
							const reader = new FileReader();
							reader.onload = () => {
								if (typeof reader.result === 'string') {
									setAvatarPreviewUrl(reader.result);
								}
							};
							reader.readAsDataURL(file);
						}}
						/>
					{/* Avatar */}
					<div
						onClick={() => fileInputRef.current?.click()}
						style={{
						position: 'absolute',
						top: 14,
						left: '50%',
						transform: 'translateX(-50%)',
						width: 118,
						height: 118,
						borderRadius: '50%',
						backgroundColor: colors.blue_panel,
						border: `2px solid ${colors.black}`,
						backgroundImage: (avatarPreviewUrl ?? profile?.photo_url) ? `url(${avatarPreviewUrl ?? profile?.photo_url})` : 'none',
						backgroundSize: 'cover',
						backgroundPosition: 'center',
						zIndex: 1,
						cursor: 'pointer',
					}}>
						<img
							src={penIcon}
							alt="Edit"
							style={{
								position: 'absolute',
							top: 4,
							right: 4,
							width: 24,
							height: 24,
								zIndex: 5,
								cursor: 'pointer',
							}}
						/>
					</div>
						{/* Name label (same style as LANGUAGE) */}
						<div style={{ position: 'absolute', top: 118, left: 16, zIndex: 1 }}>
							<div style={{ ...MediumValueTextStroke({ position: { top: 0, left: 0 } }), fontSize: 16 } as React.CSSProperties}>{t('player_header/settings/name')}</div>
							<div style={{ ...MediumValueTextFill({ position: { top: 0, left: 0 } }), fontSize: 16 } as React.CSSProperties}>{t('player_header/settings/name')}</div>
						</div>
						{/* Name input (slightly shifted) */}
						<div style={{
							position: 'absolute',
							top: 148, // slightly lower
							left: 16,
							width: 326,
							height: 44,
							background: `linear-gradient(180deg, ${colors.blue_shadow} 0%, ${colors.blue_grad_medium} 100%)`,
							border: `1px solid ${colors.black}`,
							borderRadius: 12,
							boxShadow: 'inset 0 2px 0 rgba(0, 0, 0, 0.25)',
							display: 'flex',
							alignItems: 'center',
							padding: '0 12px',
							zIndex: 1,
						}}>
							<input
								type="text"
								value={name}
								onChange={(e) => setName(e.target.value)}
								autoComplete="off"
								style={{
									width: '100%',
									background: 'transparent',
									border: 'none',
									outline: 'none',
									fontFamily: 'Bowlby One SC, cursive, sans-serif',
									fontWeight: 400,
									fontSize: 16,
									lineHeight: '24px',
									color: colors.white,
									textShadow: '-1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000',
									WebkitAppearance: 'none',
								} as React.CSSProperties}
							/>
						</div>
					</div>

					{/* Language selection – dark container without top light strip */}
					<div style={{ position: 'relative', width: 358, height: 120, flexShrink: 0 }}>
						<AdditionalBluePanel
							anchor="top"
							top={0}
							left={0}
							width={358}
							height={120}
							zIndex={0}
							withBlackBorder={true}
							borderRadius="12px"
							background={`linear-gradient(to bottom, ${colors.blue_grad_bright}, ${colors.blue_container})`}
						/>
						{/* Title inside container */}
						<div style={{ position: 'absolute', top: 8, left: 16, zIndex: 1 }}>
							<div style={{ ...MediumValueTextStroke({ position: { top: 0, left: 0 } }), fontSize: 16 } as React.CSSProperties}>{t('player_header/settings/language')}</div>
							<div style={{ ...MediumValueTextFill({ position: { top: 0, left: 0 } }), fontSize: 16 } as React.CSSProperties}>{t('player_header/settings/language')}</div>
						</div>
					<Selector
						top={52}
						left={16}
						width={326}
						height={44}
						text={languageSwitcher.options.find((_, i) => ['en', 'ru'][i] === pendingLanguage) ?? languageSwitcher.currentLanguage}
						options={languageSwitcher.options}
						onChange={(selectedOption) => {
							// Только запоминаем выбор — применяем при Save
							const langMap: Record<string, string> = { 'English': 'en', 'Русский': 'ru' };
							const lang = langMap[selectedOption];
							if (lang) setPendingLanguage(lang);
						}}
					/>
					</div>
					
					{/* Отступ перед кнопкой - такой же как между панелями */}
					<div style={{ height: 12, width: '100%', flexShrink: 0 }} />
					
				{/* Кнопка SAVE внутри скролл-панели */}
				<div style={{
					width: 358,
					height: 48,
					flexShrink: 0,
				}}>
				<Button
					width={358}
					height={48}
					palette="green"
					onClick={async () => {
						try {
							// 1. Загрузить новую аватарку, если выбрана
							if (pendingAvatarFile) {
								await uploadUserAvatar(pendingAvatarFile);
								setPendingAvatarFile(null);
							}
							// 2. Сохранить имя и язык
							const lang = pendingLanguage === 'ru' ? 'RUSSIAN' : 'ENGLISH';
							await updateUserProfile({
								username: name,
								language: lang,
								sound: true,
							});
							// 3. Применить язык в UI
							setLanguage(pendingLanguage as 'en' | 'ru');
							// 4. Обновить глобальный профиль — аватарка обновится везде
							await refetchGlobalProfile();
							fetchUserProfile().then(setProfile).catch(() => {});
						} catch (err) {
							console.error(err);
						}
					}}
				>
						{t('player_header/settings/save')}
					</Button>
				</div>
				</div>
			</div>

			{/* Bottom Navigation Bar теперь рендерится глобально через GlobalMainMenuFooter */}
		</>
	);
}


