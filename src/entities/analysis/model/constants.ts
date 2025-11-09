export const ANALYSIS_TYPES = ['ЭКГ', 'ХМЭКГ', 'Спирометрия', 'СМАД'] as const;

export const STATUS_CONFIG = {
    pending: {label: 'Ожидает', variant: 'secondary' as const},
    in_work: {label: 'В работе', variant: 'default' as const},
    completed: {label: 'Готово', variant: 'success' as const},
    rejected: {label: 'Возврат', variant: 'destructive' as const},
} as const;
