/**
 * Логика расчёта уровня и прогресса XP.
 *
 * Бэкенд обнуляет experience при каждом повышении уровня.
 * experience в профиле — это XP, набранный внутри текущего уровня.
 *
 * Для перехода с уровня n на уровень n+1 нужно n * 100 XP:
 *   1 → 2: 100 XP
 *   2 → 3: 200 XP
 *   3 → 4: 300 XP
 *   5 → 6: 500 XP
 *   n → n+1: n * 100 XP
 */

export interface XpProgress {
    /** Текущий уровень */
    currentLevel: number;
    /** XP набранный в текущем уровне (из профиля) */
    xpInCurrentLevel: number;
    /** Сколько XP нужно для следующего уровня (level * 100) */
    xpNeededForNextLevel: number;
    /** Прогресс в процентах (0–100) */
    progressPercent: number;
}

/**
 * Рассчитывает прогресс XP.
 * @param experience — XP внутри текущего уровня (бэк обнуляет при левел-апе)
 * @param level — текущий уровень из профиля
 */
export function getXpProgress(experience: number, level?: number): XpProgress {
    const currentLevel = Math.max(1, level ?? 1);
    const xpInCurrentLevel = Math.max(0, experience);
    const xpNeededForNextLevel = currentLevel * 100;

    const progressPercent = xpNeededForNextLevel > 0
        ? Math.min(100, (xpInCurrentLevel / xpNeededForNextLevel) * 100)
        : 0;

    return {
        currentLevel,
        xpInCurrentLevel,
        xpNeededForNextLevel,
        progressPercent,
    };
}
