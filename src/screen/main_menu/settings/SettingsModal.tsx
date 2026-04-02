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

const ALLOWED_AVATAR_TYPES = new Set(['image/jpeg', 'image/png']);
const MAX_AVATAR_SIZE_BYTES = 1 * 1024 * 1024;
const AVATAR_PANEL_BASE_HEIGHT_PX = 220;
const AVATAR_PANEL_ERROR_EXTRA_HEIGHT_PX = 16;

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
	const [avatarUploadError, setAvatarUploadError] = React.useState<string | null>(null);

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

	const avatarPanelHeight = avatarUploadError
		? AVATAR_PANEL_BASE_HEIGHT_PX + AVATAR_PANEL_ERROR_EXTRA_HEIGHT_PX
		: AVATAR_PANEL_BASE_HEIGHT_PX;

	const validateAvatarFile = React.useCallback((file: File): string | null => {
		// Некоторые браузеры возвращают '' для .JPG — тогда проверяем расширение как запасной вариант
		const mimeType = file.type || (() => {
			const ext = file.name.split('.').pop()?.toLowerCase();
			if (ext === 'jpg' || ext === 'jpeg') return 'image/jpeg';
			if (ext === 'png') return 'image/png';
			return '';
		})();
		if (!ALLOWED_AVATAR_TYPES.has(mimeType)) {
			return t('player_header/settings/avatar/error_type');
		}
		if (file.size > MAX_AVATAR_SIZE_BYTES) {
			return t('player_header/settings/avatar/error_size');
		}
		return null;
	}, [t]);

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
					<div style={{ position: 'relative', width: 358, height: avatarPanelHeight, marginBottom: 12, flexShrink: 0, transition: 'height 220ms ease' }}>
						<AdditionalBluePanel
							anchor="top"
							top={0}
							left={0}
							width={358}
							height={avatarPanelHeight}
							zIndex={0}
							withBlackBorder={true}
							borderRadius="12px"
							background={`linear-gradient(to bottom, ${colors.blue_grad_bright}, ${colors.blue_container})`}
							transitionHeightMs={220}
						/>
						<div
							aria-hidden
							style={{
								position: 'absolute',
								inset: 0,
								borderRadius: 12,
								border: `1px solid ${avatarUploadError ? colors.red : 'transparent'}`,
								background: avatarUploadError
									? `linear-gradient(to bottom, ${colors.red_glare}, ${colors.red})`
									: 'linear-gradient(to bottom, rgba(0,0,0,0), rgba(0,0,0,0))',
								opacity: avatarUploadError ? 0.22 : 0,
								boxShadow: avatarUploadError ? `inset 0 -6px 0 ${colors.red_shadow}` : 'none',
								transition: 'opacity 220ms ease, background 220ms ease, border-color 220ms ease, box-shadow 220ms ease',
								pointerEvents: 'none',
								zIndex: 0,
							}}
						/>
						{/* Hidden file input for avatar change */}
						<input
							ref={fileInputRef}
							type="file"
							accept="image/jpeg,image/png"
							style={{ display: 'none' }}
						onChange={(e) => {
							const file = e.target.files?.[0];
							if (!file) return;
							const validationError = validateAvatarFile(file);
							if (validationError) {
								setAvatarUploadError(validationError);
								setPendingAvatarFile(null);
								e.currentTarget.value = '';
								return;
							}
							setAvatarUploadError(null);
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
						border: `2px solid ${avatarUploadError ? colors.red : colors.black}`,
						backgroundImage: (avatarPreviewUrl ?? profile?.photo_url) ? `url(${avatarPreviewUrl ?? profile?.photo_url})` : 'none',
						backgroundSize: 'cover',
						backgroundPosition: 'center',
						zIndex: 1,
						cursor: 'pointer',
						boxShadow: avatarUploadError ? `0 0 0 2px ${colors.red_glare}` : 'none',
						transition: 'border-color 220ms ease, box-shadow 220ms ease',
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
						<div
							style={{
								position: 'absolute',
								left: 16,
								right: 16,
								top: 198,
								height: 18,
								opacity: avatarUploadError ? 1 : 0,
								transform: `translateY(${avatarUploadError ? 0 : -4}px)`,
								transition: 'opacity 220ms ease, transform 220ms ease',
								zIndex: 1,
								pointerEvents: 'none',
								fontFamily: 'Bowlby One SC, cursive, sans-serif',
								fontSize: 12,
								lineHeight: '18px',
								color: colors.white,
								textAlign: 'center',
								textShadow: '-1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000',
								whiteSpace: 'nowrap',
								overflow: 'hidden',
								textOverflow: 'ellipsis',
							}}
						>
							{avatarUploadError ?? ''}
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
							setAvatarUploadError(null);
							// 1. Загрузить новую аватарку, если выбрана
							if (pendingAvatarFile) {
								const validationError = validateAvatarFile(pendingAvatarFile);
								if (validationError) {
									setAvatarUploadError(validationError);
									return;
								}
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
							const errorText = err instanceof Error ? err.message : String(err);
						if (errorText.includes('Invalid file type')) {
							setAvatarUploadError(t('player_header/settings/avatar/error_type'));
						} else if (errorText.includes('File too large') || errorText.includes('413')) {
							setAvatarUploadError(t('player_header/settings/avatar/error_too_large'));
						} else {
							// TypeError "Failed to fetch" — сетевая ошибка или CORS, не путаем с ошибкой размера
							setAvatarUploadError(t('player_header/settings/avatar/error_upload'));
						}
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


