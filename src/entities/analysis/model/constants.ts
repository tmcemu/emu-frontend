export const ANALYSIS_TYPES = ['ЭКГ', 'ХМЭКГ', 'Спирометрия', 'СМАД'] as const;

export const STATUS_CONFIG = {
    pending: {label: 'Ожидает', variant: 'secondary' as const},
    in_progress: {label: 'В процессе', variant: 'default' as const},
    completed: {label: 'Завершен', variant: 'success' as const},
    rejected: {label: 'Отклонен', variant: 'destructive' as const},
} as const;
